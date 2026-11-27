"""Officer advice: balance plan, AI-assisted message writing, sending to farmers, history."""
import json
import uuid
from datetime import timedelta

from django.db import transaction
from django.db.models import Count, Q
from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from apps.accounts.permissions import IsOfficer
from apps.ai.prompts import officer_message_messages
from apps.ai.router import AIUnavailable, generate
from apps.crops.models import Crop
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan

from .advice import has_only_known_numbers
from .engine.balance import balance_plan
from .engine.crowd import upazila_crowd
from .models import Advisory


class AdviceThrottle(UserRateThrottle):
    rate = "60/hour"


class TargetSerializer(serializers.Serializer):
    type = serializers.ChoiceField(choices=["all", "crop", "farmer"])
    crop_code = serializers.CharField(required=False, allow_blank=True, default="")
    farmer_id = serializers.UUIDField(required=False, allow_null=True, default=None)


def share_group_messages(farmer, plan) -> int:
    """Give a new farmer the latest group messages of their upazila this season (one per batch)."""
    seen, created = set(), []
    recent = (
        Advisory.objects.filter(
            farmer__upazila_id=farmer.upazila_id,
            created_at__gte=plan.created_at - timedelta(days=120),
        )
        .filter(Q(audience="all") | Q(audience="crop", audience_crop=plan.crop.code))
        .order_by("-created_at")
    )
    for a in recent[:50]:
        if a.batch in seen or len(seen) >= 5:
            continue
        seen.add(a.batch)
        created.append(
            Advisory(
                farmer=farmer, from_crop=a.from_crop, to_crop=a.to_crop, reason_bn=a.reason_bn, reason_en=a.reason_en,
                sent_by=a.sent_by, batch=a.batch, audience=a.audience, audience_crop=a.audience_crop,
            )
        )
    Advisory.objects.bulk_create(created)
    return len(created)


def target_farmers(officer, target: dict):
    """Farmers in the officer's own upazila who planned something this season and match the target."""
    season, year = current_season(), season_year()
    farmers = Farmer.objects.filter(
        upazila_id=officer.profile.upazila_id, plans__season=season, plans__year=year
    ).distinct()
    if target["type"] == "crop":
        farmers = farmers.filter(plans__crop__code=target["crop_code"], plans__season=season, plans__year=year)
    elif target["type"] == "farmer":
        farmers = farmers.filter(public_id=target["farmer_id"])
    return farmers


class BalancePlanView(APIView):
    """GET /api/officer/balance/"""

    permission_classes = [IsOfficer]

    def get(self, request):
        return Response(
            {"plan": balance_plan(request.user.profile.upazila_id, current_season(), season_year())}
        )


class RecipientCount(APIView):
    """POST {target} -> how many farmers would get the message."""

    permission_classes = [IsOfficer]

    def post(self, request):
        s = TargetSerializer(data=request.data.get("target", {}))
        s.is_valid(raise_exception=True)
        return Response({"count": target_farmers(request.user, s.validated_data).count()})


class DraftSerializer(serializers.Serializer):
    note = serializers.CharField(min_length=3, max_length=2000)
    target = TargetSerializer()


class DraftMessage(APIView):
    """POST {note, target} -> polished message (AI). Falls back to the officer's own words."""

    permission_classes = [IsOfficer]
    throttle_classes = [AdviceThrottle]

    def post(self, request):
        s = DraftSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        note, target = s.validated_data["note"].strip(), s.validated_data["target"]
        profile = request.user.profile
        crowd = upazila_crowd(profile.upazila_id, current_season(), season_year())
        facts = {
            "officer_name": profile.full_name,
            "upazila": profile.upazila.name_bn,
            "audience": target["type"],
            "crops": [
                {"crop": c.name_bn, "risk": c.risk,
                 "planted_percent_of_demand": round(c.ratio * 100) if c.ratio else None,
                 "national_market": c.national.get("reason_bn", "")}
                for c in crowd.values()
                if c.planned_bigha > 0 and (target["type"] != "crop" or c.crop_code == target["crop_code"])
            ][:6],
            "safe_crops": [c.name_bn for c in crowd.values() if c.risk == "low"][:4],
            "all_crop_names": [c.name_bn for c in crowd.values()],
        }
        if target["type"] == "farmer":
            farmer = target_farmers(request.user, target).first()
            facts["farmer_name"] = farmer.name if farmer else ""
        try:
            result = generate(officer_message_messages(note, facts), json_mode=True, temperature=0.3, max_tokens=1400)
            data = json.loads(result.text)
            bn, en = str(data.get("message_bn", "")).strip(), str(data.get("message_en", "")).strip()
            allowed = {"note": note, **facts}
            if len(bn) > 20 and has_only_known_numbers(bn, allowed) and has_only_known_numbers(en, allowed):
                return Response({"message_bn": bn.replace("**", ""), "message_en": en.replace("**", ""), "ai": True})
        except (AIUnavailable, ValueError, AttributeError):
            pass
        return Response({"message_bn": note, "message_en": "", "ai": False})


class SendSerializer(serializers.Serializer):
    message_bn = serializers.CharField(min_length=5, max_length=3000)
    message_en = serializers.CharField(max_length=3000, allow_blank=True, required=False, default="")
    target = TargetSerializer()
    from_crop = serializers.CharField(required=False, allow_blank=True, default="")
    to_crop = serializers.CharField(required=False, allow_blank=True, default="")


class SendAdvice(APIView):
    """POST -> one Advisory per matching farmer in the officer's upazila."""

    permission_classes = [IsOfficer]
    throttle_classes = [AdviceThrottle]

    def post(self, request):
        s = SendSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        data = s.validated_data
        farmers = list(target_farmers(request.user, data["target"]))
        if not farmers:
            return Response({"detail": "no_recipients"}, status=status.HTTP_400_BAD_REQUEST)
        crops = {c.code: c for c in Crop.objects.filter(code__in=[data["from_crop"], data["to_crop"]])}
        batch = uuid.uuid4()
        with transaction.atomic():
            Advisory.objects.bulk_create(
                Advisory(
                    farmer=f,
                    from_crop=crops.get(data["from_crop"]),
                    to_crop=crops.get(data["to_crop"]),
                    reason_bn=data["message_bn"].strip(),
                    reason_en=data["message_en"].strip(),
                    sent_by=request.user,
                    batch=batch,
                    audience=data["target"]["type"],
                    audience_crop=data["target"]["crop_code"] if data["target"]["type"] == "crop" else "",
                )
                for f in farmers
            )
        return Response({"sent": len(farmers), "batch": str(batch)}, status=status.HTTP_201_CREATED)


class AdviceHistory(APIView):
    """GET -> messages this officer sent, newest first, with how farmers answered."""

    permission_classes = [IsOfficer]

    def get(self, request):
        rows = (
            Advisory.objects.filter(sent_by=request.user)
            .values("batch", "reason_bn", "reason_en", "from_crop__code", "to_crop__code")
            .annotate(
                total=Count("id"),
                accepted=Count("id", filter=Q(status=Advisory.Status.ACCEPTED)),
                declined=Count("id", filter=Q(status=Advisory.Status.DECLINED)),
            )
            .order_by()
        )
        first_dates = {
            a["batch"]: a["created_at"]
            for a in Advisory.objects.filter(sent_by=request.user).order_by("created_at").values("batch", "created_at")
        }
        items = [
            {
                "batch": str(r["batch"]) if r["batch"] else None,
                "message_bn": r["reason_bn"],
                "message_en": r["reason_en"],
                "from_crop": r["from_crop__code"],
                "to_crop": r["to_crop__code"],
                "total": r["total"],
                "accepted": r["accepted"],
                "declined": r["declined"],
                "created_at": first_dates.get(r["batch"]).isoformat() if first_dates.get(r["batch"]) else None,
            }
            for r in rows
        ]
        items.sort(key=lambda i: i["created_at"] or "", reverse=True)
        return Response({"results": items[:30]})
