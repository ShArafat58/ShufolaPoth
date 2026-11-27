"""Admin (national view): every upazila at once, officers, and the demand figures that drive the meter."""
from collections import defaultdict
from datetime import timedelta
from decimal import Decimal, InvalidOperation

from django.db.models import Count, Max, Q, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Profile
from apps.accounts.permissions import IsAdminRole
from apps.crops.models import Crop, DemandBaseline
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Plan
from apps.geo.models import District, Upazila

from .engine.crowd import RISK_ORDER, national_for, upazila_crowd
from .models import Advisory
from .survey import season_crops


class AdminOverview(APIView):
    """GET /api/manage/overview/ -> everything the national dashboard draws."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        season, year = current_season(), season_year()
        plans = Plan.objects.filter(season=season, year=year)
        totals = plans.aggregate(farmers=Count("farmer", distinct=True), bigha=Sum("area_bigha"))
        active_upazilas = list(plans.values_list("farmer__upazila_id", flat=True).distinct())

        # Crowd per active upazila (the same engine farmers and officers see).
        hotspots, worst_by_upazila = [], {}
        upazilas = {u.id: u for u in Upazila.objects.filter(id__in=active_upazilas).select_related("district__division")}
        for uid in active_upazilas:
            crowd = upazila_crowd(uid, season, year)
            planted = [c for c in crowd.values() if c.planned_bigha > 0]
            worst = max(planted, key=lambda c: (RISK_ORDER[c.risk], c.ratio or c.share), default=None)
            worst_by_upazila[uid] = worst.risk if worst else "low"
            u = upazilas[uid]
            for c in planted:
                if c.risk == "high":
                    hotspots.append({
                        "upazila_id": uid, "upazila_bn": u.name_bn, "upazila_en": u.name_en,
                        "district_bn": u.district.name_bn, "district_en": u.district.name_en,
                        "crop_code": c.crop_code, "crop_bn": c.name_bn, "crop_en": c.name_en,
                        "ratio": c.ratio, "share": c.share, "planned_bigha": c.planned_bigha, "farmers": c.farmers,
                    })
        hotspots.sort(key=lambda h: -(h["ratio"] or h["share"]))

        # Crops across the country.
        crop_rows = (
            plans.values("crop__code", "crop__name_bn", "crop__name_en")
            .annotate(bigha=Sum("area_bigha"), farmers=Count("farmer", distinct=True))
            .order_by("-bigha")
        )
        hot_count = defaultdict(int)
        for h in hotspots:
            hot_count[h["crop_code"]] += 1
        crops = [
            {
                "crop_code": r["crop__code"], "name_bn": r["crop__name_bn"], "name_en": r["crop__name_en"],
                "bigha": float(r["bigha"] or 0), "farmers": r["farmers"],
                "national_risk": national_for(r["crop__code"])["risk"], "hot_upazilas": hot_count[r["crop__code"]],
            }
            for r in crop_rows
        ]

        # Map: one bubble per district.
        districts = defaultdict(lambda: {"farmers": 0, "bigha": 0.0, "upazilas": 0, "risk": "low"})
        per_upazila = plans.values("farmer__upazila_id").annotate(f=Count("farmer", distinct=True), b=Sum("area_bigha"))
        for row in per_upazila:
            u = upazilas[row["farmer__upazila_id"]]
            d = districts[u.district_id]
            d.update(
                id=u.district_id, name_bn=u.district.name_bn, name_en=u.district.name_en,
                lat=float(u.district.lat or 0), lng=float(u.district.lng or 0),
                division_bn=u.district.division.name_bn, division_en=u.district.division.name_en,
            )
            d["farmers"] += row["f"]
            d["bigha"] += float(row["b"] or 0)
            d["upazilas"] += 1
            risk = worst_by_upazila[u.id]
            if RISK_ORDER[risk] > RISK_ORDER[d["risk"]]:
                d["risk"] = risk
        map_points = [d for d in districts.values() if d["lat"] and d["lng"]]

        # Divisions: how many active upazilas are in trouble.
        divisions = defaultdict(lambda: {"farmers": 0, "upazilas": 0, "hot_upazilas": 0})
        for d in districts.values():
            div = divisions[d["division_en"]]
            div.update(name_bn=d["division_bn"], name_en=d["division_en"])
            div["farmers"] += d["farmers"]
        for uid in active_upazilas:
            u = upazilas[uid]
            div = divisions[u.district.division.name_en]
            div["upazilas"] += 1
            if worst_by_upazila[uid] == "high":
                div["hot_upazilas"] += 1

        # Daily new plans, last 14 days.
        since = timezone.now() - timedelta(days=13)
        daily = dict(
            plans.filter(created_at__gte=since.replace(hour=0, minute=0, second=0))
            .annotate(day=TruncDate("created_at")).values_list("day").annotate(n=Count("id"))
        )
        today = timezone.localdate()
        trend = [{"day": (today - timedelta(days=i)).isoformat(), "plans": daily.get(today - timedelta(days=i), 0)} for i in range(13, -1, -1)]

        advice = Advisory.objects.aggregate(
            sent=Count("id"),
            accepted=Count("id", filter=Q(status=Advisory.Status.ACCEPTED)),
            declined=Count("id", filter=Q(status=Advisory.Status.DECLINED)),
        )
        by_source = dict(plans.order_by().values_list("source").annotate(n=Count("id")))

        return Response({
            "season": season,
            "year": year,
            "totals": {
                "farmers": totals["farmers"] or 0,
                "plans": plans.count(),
                "bigha": float(totals["bigha"] or 0),
                "upazilas": len(active_upazilas),
                "officers": Profile.objects.filter(role=Profile.Role.OFFICER).count(),
                "hot_upazilas": sum(1 for r in worst_by_upazila.values() if r == "high"),
            },
            "crops": crops,
            "hotspots": hotspots[:12],
            "map": map_points,
            "divisions": sorted(divisions.values(), key=lambda d: -d["farmers"]),
            "trend": trend,
            "advice": advice,
            "all_districts": [[float(d.lat), float(d.lng)] for d in District.objects.exclude(lat=None)],
            "active_without_demand": len(set(active_upazilas) - set(
                DemandBaseline.objects.filter(upazila_id__in=active_upazilas, season=season).values_list("upazila_id", flat=True)
            )),
            "idle_officers": Profile.objects.filter(role=Profile.Role.OFFICER).exclude(
                user__in=Plan.objects.filter(season=season, year=year).values("farmer__registered_by")
            ).exclude(user__in=Advisory.objects.values("sent_by")).count(),
            "by_source": {k: by_source.get(k, 0) for k in Plan.Source.values},
        })


class AdminOfficers(APIView):
    """GET /api/manage/officers/ -> officers with what they did this season."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        season, year = current_season(), season_year()
        rows = []
        profiles = Profile.objects.filter(role=Profile.Role.OFFICER).select_related("user", "upazila__district")
        sent = dict(Advisory.objects.values_list("sent_by").annotate(n=Count("batch", distinct=True)))
        last_sent = dict(Advisory.objects.values_list("sent_by").annotate(m=Max("created_at")))
        for p in profiles:
            farmers = Plan.objects.filter(farmer__upazila_id=p.upazila_id, season=season, year=year).values("farmer").distinct().count()
            surveyed = Plan.objects.filter(farmer__registered_by=p.user, season=season, year=year).count()
            rows.append({
                "username": p.user.username, "full_name": p.full_name, "is_demo": p.is_demo,
                "upazila_bn": p.upazila.name_bn if p.upazila else "", "upazila_en": p.upazila.name_en if p.upazila else "",
                "district_bn": p.upazila.district.name_bn if p.upazila else "", "district_en": p.upazila.district.name_en if p.upazila else "",
                "farmers": farmers, "surveyed": surveyed, "messages": sent.get(p.user_id, 0),
                "last_active": max(filter(None, [p.user.last_login, last_sent.get(p.user_id)]), default=p.created_at).isoformat(),
                "joined": p.created_at.isoformat(),
            })
        rows.sort(key=lambda r: (-r["farmers"], r["full_name"]))
        return Response({"results": rows})


class AdminDemand(APIView):
    """GET ?upazila=<id> -> season crops with demand + planned. POST {upazila, items:[{crop_code, demand_tonnes}]} -> save."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        try:
            upazila = Upazila.objects.select_related("district").get(id=int(request.query_params.get("upazila", 0)))
        except (Upazila.DoesNotExist, ValueError):
            return Response({"detail": "no_upazila"}, status=status.HTTP_400_BAD_REQUEST)
        season, year = current_season(), season_year()
        crowd = upazila_crowd(upazila.id, season, year)
        demands = {d.crop_id: d for d in DemandBaseline.objects.filter(upazila=upazila, season=season)}
        items = []
        for crop in season_crops():
            c = crowd.get(crop.code)
            d = demands.get(crop.id)
            items.append({
                "crop_code": crop.code, "name_bn": crop.name_bn, "name_en": crop.name_en,
                "yield_ton_per_bigha": float(crop.yield_ton_per_bigha),
                "demand_tonnes": float(d.demand_tonnes) if d else None, "source": d.source if d else "",
                "planned_bigha": c.planned_bigha if c else 0, "planned_tonnes": c.planned_tonnes if c else 0,
                "risk": c.risk if c else "low", "basis": c.basis if c else "national",
            })
        return Response({"season": season, "upazila": {"id": upazila.id, "name_bn": upazila.name_bn, "name_en": upazila.name_en}, "items": items})

    def post(self, request):
        try:
            upazila = Upazila.objects.get(id=int(request.data.get("upazila", 0)))
        except (Upazila.DoesNotExist, ValueError, TypeError):
            return Response({"detail": "no_upazila"}, status=status.HTTP_400_BAD_REQUEST)
        season = current_season()
        crops = {c.code: c for c in season_crops()}
        source = str(request.data.get("source", "")).strip()[:200] or "Entered by admin"
        saved = 0
        for item in request.data.get("items", [])[:30]:
            crop = crops.get(str(item.get("crop_code", "")))
            raw = item.get("demand_tonnes")
            if crop is None:
                continue
            if raw in (None, ""):
                # Empty box: leave the existing figure alone. Demo admin cannot delete data.
                continue
            try:
                value = Decimal(str(raw))
            except InvalidOperation:
                continue
            if not (Decimal("0.1") <= value <= Decimal("10000000")):
                continue
            DemandBaseline.objects.update_or_create(
                upazila=upazila, crop=crop, season=season, defaults={"demand_tonnes": value, "source": source}
            )
            saved += 1
        return Response({"saved": saved})
