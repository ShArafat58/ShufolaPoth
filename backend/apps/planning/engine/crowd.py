"""Crowd meter: is a crop planned beyond what the upazila needs this season?

Three ways to judge, best first. There is always a result:
1. demand   - planned harvest (area x yield) compared with the upazila's demand baseline.
2. share    - no demand data, 5+ plans: the crop's share of all planned area in the upazila,
              never lower than the country-level signal.
3. national - too few plans: the country-level market signal (production vs demand, last prices),
              from data/seed/national_signal.json, with a source link.
"""
import json
from dataclasses import asdict, dataclass
from decimal import Decimal
from functools import lru_cache
from pathlib import Path

from django.conf import settings

from django.db.models import Count, Sum

from apps.crops.models import Crop, DemandBaseline
from apps.farmers.models import Plan

# ratio = planned tonnes / demand tonnes
RATIO_LOW_MAX = 0.90   # up to 90% of demand: safe
RATIO_MID_MAX = 1.10   # 90-110%: watch
# share of all planned area (used only when there is no demand data)
SHARE_MID_MIN = 0.25
SHARE_HIGH_MIN = 0.40
MIN_PLANS_FOR_SHARE = 5
RISK_ORDER = {"low": 0, "unknown": 1, "mid": 2, "high": 3}

SIGNAL_FILE = Path(settings.BASE_DIR) / "data" / "seed" / "national_signal.json"


@lru_cache(maxsize=1)
def national_signals() -> dict[str, dict]:
    """Country-level signal per crop code. Missing file or crop -> treated as "mid"."""
    try:
        return json.loads(SIGNAL_FILE.read_text(encoding="utf-8"))["crops"]
    except (OSError, ValueError, KeyError):
        return {}


def national_for(code: str) -> dict:
    signal = national_signals().get(code)
    if not signal:
        return {"risk": "mid", "reason_bn": "", "reason_en": "", "source": "", "url": ""}
    return {k: signal.get(k, "") for k in ("risk", "reason_bn", "reason_en", "source", "url")}


@dataclass
class CropCrowd:
    crop_code: str
    name_bn: str
    name_en: str
    icon: str
    planned_bigha: float
    planned_tonnes: float
    demand_tonnes: float | None
    ratio: float | None
    share: float
    farmers: int
    room_bigha: float | None  # how many more bigha the upazila can still absorb (demand basis only)
    risk: str   # low | mid | high
    basis: str  # demand | share | national
    national: dict  # country-level signal: risk, reason_bn, reason_en, source, url

    def to_dict(self) -> dict:
        return asdict(self)


def risk_from_ratio(ratio: float) -> str:
    if ratio <= RATIO_LOW_MAX:
        return "low"
    if ratio <= RATIO_MID_MAX:
        return "mid"
    return "high"


def risk_from_share(share: float) -> str:
    if share >= SHARE_HIGH_MIN:
        return "high"
    if share >= SHARE_MID_MIN:
        return "mid"
    return "low"


def upazila_crowd(upazila_id: int, season: str, year: int) -> dict[str, CropCrowd]:
    """Crowd result for every active crop of this season in one upazila, keyed by crop code."""
    crops = {c.id: c for c in Crop.objects.filter(is_active=True) if season in c.seasons}
    planned = {
        row["crop_id"]: row
        for row in Plan.objects.filter(farmer__upazila_id=upazila_id, season=season, year=year)
        .values("crop_id")
        .annotate(bigha=Sum("area_bigha"), farmers=Count("farmer", distinct=True))
    }
    demand = {
        d.crop_id: d.demand_tonnes
        for d in DemandBaseline.objects.filter(upazila_id=upazila_id, season=season)
    }
    total_bigha = sum((row["bigha"] for row in planned.values()), Decimal("0"))
    total_plans = Plan.objects.filter(farmer__upazila_id=upazila_id, season=season, year=year).count()

    result: dict[str, CropCrowd] = {}
    for crop_id, crop in crops.items():
        row = planned.get(crop_id)
        bigha = row["bigha"] if row else Decimal("0")
        tonnes = bigha * crop.yield_ton_per_bigha
        share = float(bigha / total_bigha) if total_bigha else 0.0
        demand_t = demand.get(crop_id)

        room = None
        if demand_t:
            ratio = float(tonnes / demand_t)
            risk, basis = risk_from_ratio(ratio), "demand"
            room = max(0.0, float((demand_t - tonnes) / crop.yield_ton_per_bigha))
        elif total_plans >= MIN_PLANS_FOR_SHARE:
            local = risk_from_share(share)
            country = national_for(crop.code)["risk"]
            risk = max(local, country, key=RISK_ORDER.__getitem__)
            ratio, basis = None, "share"
        else:
            ratio, risk, basis = None, national_for(crop.code)["risk"], "national"

        result[crop.code] = CropCrowd(
            crop_code=crop.code,
            name_bn=crop.name_bn,
            name_en=crop.name_en,
            icon=crop.icon,
            planned_bigha=round(float(bigha), 2),
            planned_tonnes=round(float(tonnes), 1),
            demand_tonnes=round(float(demand_t), 1) if demand_t else None,
            ratio=round(ratio, 3) if ratio is not None else None,
            share=round(share, 3),
            farmers=row["farmers"] if row else 0,
            room_bigha=round(room, 1) if room is not None else None,
            risk=risk,
            basis=basis,
            national=national_for(crop.code),
        )
    return result


def alternatives(
    crowd: dict[str, CropCrowd],
    chosen_code: str,
    land_type: str = "",
    has_irrigation: bool | None = None,
    limit: int = 3,
) -> list[CropCrowd]:
    """Safer crops for the same land: suitable land type, water available, lowest crowd first."""
    crops = {c.code: c for c in Crop.objects.filter(code__in=crowd.keys())}
    picks = []
    for code, item in crowd.items():
        crop = crops[code]
        if code == chosen_code or item.risk == "high":
            continue
        if land_type and land_type not in crop.suitable_land_types:
            continue
        if crop.needs_irrigation and has_irrigation is False:
            continue
        picks.append(item)
    # safest first; among equals, the crop with the most free room (bigha) first
    picks.sort(key=lambda i: (RISK_ORDER[i.risk], -(i.room_bigha or 0), i.share))
    return picks[:limit]
