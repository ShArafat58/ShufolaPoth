"""Officer workspace: the crowd picture of the officer's own upazila and its farmers."""
from django.db.models import Count, Q, Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOfficer
from apps.crops.models import DemandBaseline
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Plan

from .engine.crowd import RISK_ORDER, upazila_crowd


def latest_plans(upazila_id: int, season: str, year: int):
    return (
        Plan.objects.filter(farmer__upazila_id=upazila_id, season=season, year=year)
        .select_related("farmer", "crop")
        .order_by("-created_at")
    )


def plan_row(plan: Plan, risk: str) -> dict:
    return {
        "farmer_id": str(plan.farmer.public_id),
        "name": plan.farmer.name,
        "village": plan.farmer.village,
        "crop": plan.crop.code,
        "crop_name_bn": plan.crop.name_bn,
        "crop_name_en": plan.crop.name_en,
        "area_bigha": float(plan.area_bigha),
        "land_type": plan.land_type,
        "source": plan.source,
        "risk": risk,
        "is_demo": plan.farmer.is_demo,
        "created_at": plan.created_at.isoformat(),
    }


class OfficerDashboard(APIView):
    """GET /api/officer/dashboard/"""

    permission_classes = [IsOfficer]

    def get(self, request):
        upazila_id = request.user.profile.upazila_id
        season, year = current_season(), season_year()
        crowd = upazila_crowd(upazila_id, season, year)
        plans = latest_plans(upazila_id, season, year)
        totals = plans.aggregate(farmers=Count("farmer", distinct=True), bigha=Sum("area_bigha"))

        crops = sorted(
            (c.to_dict() for c in crowd.values() if c.planned_bigha > 0),
            key=lambda c: (-RISK_ORDER[c["risk"]], -(c["ratio"] or c["share"])),
        )
        alerts = [c for c in crops if c["risk"] == "high"]
        safe = sorted(
            (c.to_dict() for c in crowd.values() if c.risk == "low"),
            key=lambda c: -(c["room_bigha"] or 0),
        )[:4]
        by_source = dict(plans.order_by().values_list("source").annotate(n=Count("id")))
        return Response(
            {
                "season": season,
                "year": year,
                "demo_area": DemandBaseline.objects.filter(upazila_id=upazila_id).exists(),
                "totals": {
                    "farmers": totals["farmers"] or 0,
                    "plans": plans.count(),
                    "bigha": float(totals["bigha"] or 0),
                    "crops": len(crops),
                    "high_risk": len(alerts),
                },
                "by_source": {k: by_source.get(k, 0) for k in Plan.Source.values},
                "sample_count": 0 if request.user.profile.is_demo
                else plans.filter(farmer__is_demo=True, farmer__registered_by=request.user).count(),
                "crops": crops,
                "alerts": alerts,
                "safe": safe,
                "recent": [plan_row(p, crowd[p.crop.code].risk if p.crop.code in crowd else "mid") for p in plans[:6]],
            }
        )


class OfficerFarmers(APIView):
    """GET /api/officer/farmers/?q=&crop=&risk= -> this season's plans in the officer's upazila."""

    permission_classes = [IsOfficer]

    def get(self, request):
        upazila_id = request.user.profile.upazila_id
        season, year = current_season(), season_year()
        crowd = upazila_crowd(upazila_id, season, year)
        plans = latest_plans(upazila_id, season, year)
        q = request.query_params.get("q", "").strip()
        if q:
            plans = plans.filter(Q(farmer__name__icontains=q) | Q(farmer__village__icontains=q))
        village = request.query_params.get("village", "").strip()
        if village:
            plans = plans.filter(farmer__village=village)
        crop = request.query_params.get("crop", "")
        if crop:
            plans = plans.filter(crop__code=crop)
        rows = [plan_row(p, crowd[p.crop.code].risk if p.crop.code in crowd else "mid") for p in plans[:300]]
        risk = request.query_params.get("risk", "")
        if risk:
            rows = [r for r in rows if r["risk"] == risk]
        villages = sorted(
            set(latest_plans(upazila_id, season, year).exclude(farmer__village="").values_list("farmer__village", flat=True))
        )
        return Response({"season": season, "year": year, "count": len(rows), "results": rows, "villages": villages})
