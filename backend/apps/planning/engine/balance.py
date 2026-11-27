"""Balance plan: how much land should move out of over-planted crops, and into which crops.

For a crop with demand data: excess = (planned tonnes - demand) / yield, in bigha.
For a high-risk crop without demand data: move 30% of its land (a cautious rule of thumb).
The excess goes to low-risk crops with free room first, then to other low-risk crops.
Each farmer of the crop gets a share of the excess in proportion to their land, rounded to 0.5 bigha.
"""
from decimal import Decimal

from apps.crops.models import Crop
from apps.farmers.models import Plan

from .crowd import CropCrowd, upazila_crowd

NO_DEMAND_SHARE = 0.3


def round_half(value: float) -> float:
    return max(0.5, round(value * 2) / 2) if value > 0 else 0.0


def balance_plan(upazila_id: int, season: str, year: int) -> list[dict]:
    crowd = upazila_crowd(upazila_id, season, year)
    crops = {c.code: c for c in Crop.objects.filter(code__in=crowd.keys())}
    receivers: list[CropCrowd] = sorted(
        (c for c in crowd.values() if c.risk == "low"), key=lambda c: -(c.room_bigha or 0)
    )
    result = []
    for item in sorted(crowd.values(), key=lambda c: -(c.ratio or c.share)):
        if item.risk != "high" or item.planned_bigha <= 0:
            continue
        crop = crops[item.crop_code]
        if item.demand_tonnes is not None:
            excess = (item.planned_tonnes - item.demand_tonnes) / float(crop.yield_ton_per_bigha)
        else:
            excess = item.planned_bigha * NO_DEMAND_SHARE
        excess = round(max(0.0, min(excess, item.planned_bigha)), 1)
        if excess <= 0:
            continue

        moves, left = [], excess
        for r in receivers:
            if left <= 0:
                break
            take = min(left, r.room_bigha) if r.room_bigha else left / 2 if len(receivers) > 1 else left
            take = round(take, 1)
            if take <= 0:
                continue
            moves.append({"crop_code": r.crop_code, "name_bn": r.name_bn, "name_en": r.name_en, "bigha": take})
            left = round(left - take, 1)

        plans = (
            Plan.objects.filter(farmer__upazila_id=upazila_id, season=season, year=year, crop=crop)
            .select_related("farmer")
            .order_by("-area_bigha")
        )
        total = sum((p.area_bigha for p in plans), Decimal("0")) or Decimal("1")
        farmers = [
            {
                "farmer_id": str(p.farmer.public_id),
                "name": p.farmer.name,
                "village": p.farmer.village,
                "area_bigha": float(p.area_bigha),
                "suggest_bigha": min(float(p.area_bigha), round_half(excess * float(p.area_bigha / total))),
            }
            for p in plans
        ]
        result.append(
            {
                "crop_code": item.crop_code,
                "name_bn": item.name_bn,
                "name_en": item.name_en,
                "ratio": item.ratio,
                "basis": item.basis,
                "planned_bigha": item.planned_bigha,
                "excess_bigha": excess,
                "moves": moves,
                "farmers": farmers,
            }
        )
    return result
