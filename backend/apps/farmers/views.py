"""Public farmer endpoints (no login). The farmer is identified by a random public id kept on the phone."""
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from apps.crops.models import DemandBaseline
from apps.crops.seasons import current_season, season_year
from apps.planning.advice import farmer_advice
from apps.planning.advice_views import share_group_messages
from apps.planning.engine.crowd import alternatives, upazila_crowd

from .models import Farmer, Plan
from .serializers import FarmerPlanCreateSerializer


class FarmerPlanCreate(APIView):
    """POST /api/farmers/plans/ -> create farmer + plan, return the farmer's public id."""

    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        serializer = FarmerPlanCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        with transaction.atomic():
            farmer = Farmer.objects.create(name=data["name"], upazila=data["upazila"], village=data["village"])
            plan = Plan.objects.create(
                farmer=farmer,
                crop=data["crop"],
                season=current_season(),
                year=season_year(),
                area_bigha=data["area_bigha"],
                land_type=data["land_type"],
                has_irrigation=data["has_irrigation"],
                previous_crop=data["previous_crop"],
                source=Plan.Source.SELF,
            )
            share_group_messages(farmer, plan)
        return Response({"farmer_id": str(farmer.public_id)}, status=status.HTTP_201_CREATED)


def farmer_summary(public_id) -> dict | None:
    """Everything the result page shows for one farmer. None if the farmer has no plan."""
    farmer = get_object_or_404(Farmer.objects.select_related("upazila__district__division"), public_id=public_id)
    plan = farmer.plans.select_related("crop", "previous_crop").order_by("-created_at").first()
    if plan is None:
        return None
    return _summary(farmer, plan)


class FarmerSummary(APIView):
    """GET /api/farmers/<public_id>/ -> farmer, latest plan, crowd meter and safer alternatives."""

    def get(self, request, public_id):
        data = farmer_summary(public_id)
        if data is None:
            return Response({"detail": "No plan"}, status=status.HTTP_404_NOT_FOUND)
        return Response(data)


class AdviceThrottle(AnonRateThrottle):
    rate = "30/hour"


class FarmerAdvice(APIView):
    """GET /api/farmers/<public_id>/advice/?lang=bn|en -> personal advice text (AI, or rules if AI is down)."""

    throttle_classes = [AdviceThrottle]

    def get(self, request, public_id):
        data = farmer_summary(public_id)
        if data is None:
            return Response({"detail": "No plan"}, status=status.HTTP_404_NOT_FOUND)
        return Response(farmer_advice(data, request.query_params.get("lang", "bn")))


def _summary(farmer, plan) -> dict:
    crowd = upazila_crowd(farmer.upazila_id, plan.season, plan.year)
    chosen = crowd.get(plan.crop.code)
    alts = alternatives(crowd, plan.crop.code, plan.land_type, plan.has_irrigation)
    upazila = farmer.upazila
    advisories = [
        {
            "id": a.id,
            "from_crop": a.from_crop.code if a.from_crop else None,
            "to_crop": a.to_crop.code if a.to_crop else None,
            "area_bigha": float(a.area_bigha) if a.area_bigha is not None else None,
            "message_bn": a.reason_bn,
            "message_en": a.reason_en,
            "officer": a.sent_by.profile.full_name if a.sent_by and hasattr(a.sent_by, "profile") else "",
            "status": a.status,
            "created_at": a.created_at.isoformat(),
        }
        for a in farmer.advisories.select_related("from_crop", "to_crop", "sent_by__profile").order_by("-created_at")[:10]
    ]
    return (
        {
            "farmer": {
                "id": str(farmer.public_id),
                "name": farmer.name,
                "village": farmer.village,
                "upazila": {"id": upazila.id, "name_bn": upazila.name_bn, "name_en": upazila.name_en},
                "district": {"name_bn": upazila.district.name_bn, "name_en": upazila.district.name_en},
                "division": {"name_bn": upazila.district.division.name_bn, "name_en": upazila.district.division.name_en},
            },
            "plan": {
                "id": plan.id,
                "crop": plan.crop.code,
                "crop_name_bn": plan.crop.name_bn,
                "crop_name_en": plan.crop.name_en,
                "crop_icon": plan.crop.icon,
                "area_bigha": float(plan.area_bigha),
                "land_type": plan.land_type,
                "has_irrigation": plan.has_irrigation,
                "previous_crop": plan.previous_crop.code if plan.previous_crop else None,
                "season": plan.season,
                "year": plan.year,
            },
            "crowd": chosen.to_dict() if chosen else None,
            "upazila_crops": sorted(
                (c.to_dict() for c in crowd.values() if c.planned_bigha > 0),
                key=lambda c: -(c["ratio"] if c["ratio"] is not None else c["share"]),
            ),
            "alternatives": [a.to_dict() for a in alts],
            # Demo upazilas use example farmers and demand figures; the page says so.
            "demo_area": DemandBaseline.objects.filter(upazila_id=farmer.upazila_id).exists(),
            "advisories": advisories,
        }
    )


class AdvisoryAnswer(APIView):
    """POST /api/farmers/<public_id>/advisories/<id>/ {status: accepted|declined}"""

    throttle_classes = [AnonRateThrottle]

    def post(self, request, public_id, advisory_id):
        from django.utils import timezone

        from apps.planning.models import Advisory

        answer = request.data.get("status")
        if answer not in (Advisory.Status.ACCEPTED, Advisory.Status.DECLINED):
            return Response({"detail": "bad_status"}, status=status.HTTP_400_BAD_REQUEST)
        advisory = get_object_or_404(Advisory, id=advisory_id, farmer__public_id=public_id)
        advisory.status = answer
        advisory.responded_at = timezone.now()
        advisory.save(update_fields=["status", "responded_at"])
        return Response({"id": advisory.id, "status": advisory.status})
