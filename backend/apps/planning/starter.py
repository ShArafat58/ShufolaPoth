"""Help for a new officer whose upazila has no data yet: the real national market picture,
and optional clearly-labelled sample farmers (is_demo) that can be removed with one click."""
import random

from django.db import transaction
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOfficer
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan

from .engine.crowd import RISK_ORDER, national_for
from .survey import season_crops

SAMPLE_NAMES = [
    "আব্দুল করিম", "রহিমা খাতুন", "মোঃ জসিম উদ্দিন", "সাবিনা ইয়াসমিন", "নূর ইসলাম", "হালিমা বেগম",
    "মোঃ শফিকুল", "আনোয়ারা বেগম", "রফিকুল ইসলাম", "মরিয়ম আক্তার", "জাহিদ হাসান", "শাহনাজ পারভীন",
]
SAMPLE_VILLAGES = ["উত্তরপাড়া", "দক্ষিণপাড়া", "পূর্বপাড়া", "পশ্চিমপাড়া"]
# More sample farmers on crowded crops, like real herd behaviour.
WEIGHT = {"high": 5, "mid": 2, "low": 1}


class MarketPicture(APIView):
    """GET /api/officer/market/ -> this season's crops with the country-level signal and source."""

    permission_classes = [IsOfficer]

    def get(self, request):
        items = []
        for crop in season_crops():
            signal = national_for(crop.code)
            items.append(
                {
                    "crop_code": crop.code,
                    "name_bn": crop.name_bn,
                    "name_en": crop.name_en,
                    "risk": signal["risk"],
                    "reason_bn": signal["reason_bn"],
                    "reason_en": signal["reason_en"],
                    "source": signal["source"],
                    "url": signal["url"],
                }
            )
        items.sort(key=lambda i: -RISK_ORDER[i["risk"]])
        return Response({"season": current_season(), "items": items})


class SampleData(APIView):
    """POST {action: add|remove} -> 12 labelled sample farmers for the officer's upazila, or remove them."""

    permission_classes = [IsOfficer]

    def post(self, request):
        upazila_id = request.user.profile.upazila_id
        if request.user.profile.is_demo:
            # The demo officer's upazila already has the seeded demo scenario; keep it intact.
            return Response({"added": 0, "removed": 0, "detail": "demo_officer"})
        mine = Farmer.objects.filter(upazila_id=upazila_id, is_demo=True, registered_by=request.user)
        if request.data.get("action") == "remove":
            removed = mine.count()
            mine.delete()
            return Response({"removed": removed})
        if mine.exists():
            return Response({"added": 0, "detail": "already_added"})
        crops = season_crops()
        rng = random.Random(upazila_id)
        weights = [WEIGHT[national_for(c.code)["risk"]] for c in crops]
        with transaction.atomic():
            for i, name in enumerate(SAMPLE_NAMES):
                crop = rng.choices(crops, weights=weights)[0]
                farmer = Farmer.objects.create(
                    name=name, village=SAMPLE_VILLAGES[i % 4], upazila_id=upazila_id, registered_by=request.user, is_demo=True
                )
                Plan.objects.create(
                    farmer=farmer, crop=crop, season=current_season(), year=season_year(),
                    area_bigha=rng.choice([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), source=Plan.Source.OFFICER,
                )
        return Response({"added": len(SAMPLE_NAMES)})
