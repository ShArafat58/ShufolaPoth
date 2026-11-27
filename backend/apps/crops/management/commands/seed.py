"""Load reference data and the demo scenario.

Usage:
    python manage.py seed            # geo + crops + demo users/farmers
    python manage.py seed --no-demo  # only geo + crops
    python manage.py seed --reset-demo  # also delete test plans sent to the demo upazilas

Geo data: github.com/nuhil/bangladesh-geocode (MIT licence).
Demo farmers, plans and demand are generated, not real survey data.
"""
import json
import os
import random
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.accounts.models import Profile
from apps.crops.models import Crop, DemandBaseline
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan
from apps.geo.models import District, Division, Upazila

SEED_DIR = Path(settings.BASE_DIR) / "data" / "seed"

# (district, upazila, crop that most farmers rush to this season)
DEMO_AREAS = [
    ("Bogura", "Shibganj", "potato"),
    ("Rajshahi", "Godagari", "tomato"),
    ("Faridpur", "Faridpur Sadar", "onion"),
    ("Chandpur", "Matlab Uttar", "tomato"),
]
OTHER_CROPS = ["maize", "sweet_pumpkin", "wheat", "mustard", "lentil", "garlic", "cauliflower", "brinjal", "boro_rice"]
FARMERS_PER_AREA = 30
# Extra bigha each crop can still absorb in a demo upazila (drives the "safer crop" suggestions)
SAFE_ROOM_BIGHA = {"maize": 20, "sweet_pumpkin": 15, "mustard": 12, "wheat": 10, "lentil": 10}
DEFAULT_ROOM_BIGHA = 5
DEMO_OFFICER_AREA = ("Bogura", "Shibganj")

FARMER_NAMES = [
    "রহিম মিয়া", "করিম উদ্দিন", "আব্দুল জলিল", "সালমা বেগম", "হাসান আলী", "জামাল হোসেন",
    "রফিকুল ইসলাম", "মোস্তফা কামাল", "নুরুল আমিন", "শাহানা খাতুন", "আনোয়ার হোসেন",
    "মজিবুর রহমান", "ফাতেমা বেগম", "শফিকুল ইসলাম", "আলমগীর হোসেন", "রুবিনা আক্তার",
    "কামরুল হাসান", "আজিজুল হক", "সিরাজুল ইসলাম", "মনিরুজ্জামান", "বাবুল মিয়া", "জাহানারা বেগম",
]
VILLAGES = ["পূর্বপাড়া", "পশ্চিমপাড়া", "উত্তরপাড়া", "দক্ষিণপাড়া", "মধ্যপাড়া", "নতুনহাট"]


def load_table(name: str) -> list[dict]:
    """Read a nuhil/bangladesh-geocode export and return its rows."""
    path = SEED_DIR / f"{name}.json"
    if not path.exists() or path.stat().st_size == 0:
        raise CommandError(f"{path} is missing or empty. Download the geo files first.")
    data = json.loads(path.read_text(encoding="utf-8"))
    for block in data:
        if isinstance(block, dict) and block.get("type") == "table":
            return block["data"]
    raise CommandError(f"No table data found in {path}")


def to_decimal(value, places: int = 6) -> Decimal | None:
    if value in (None, ""):
        return None
    return round(Decimal(str(value)), places)


class Command(BaseCommand):
    help = "Seed geo areas, crops, and the demo scenario (users, farmers, plans, demand)."

    def add_arguments(self, parser):
        parser.add_argument("--no-demo", action="store_true", help="Skip demo users and farmers.")
        parser.add_argument(
            "--reset-demo", action="store_true", help="Delete non-demo farmers in the demo upazilas (test entries)."
        )

    @transaction.atomic
    def handle(self, *args, **options):
        self.seed_geo()
        self.seed_crops()
        if options["reset_demo"]:
            demo_upazilas = DemandBaseline.objects.values_list("upazila_id", flat=True).distinct()
            removed, _ = Farmer.objects.filter(upazila_id__in=demo_upazilas, is_demo=False).delete()
            self.stdout.write(f"Reset demo: removed {removed} test rows from the demo upazilas.")
        if not options["no_demo"]:
            self.seed_demo()
        self.stdout.write(self.style.SUCCESS("Seed finished."))

    # ---------- geo ----------
    def seed_geo(self):
        divisions = load_table("divisions")
        districts = load_table("districts")
        upazilas = load_table("upazilas")
        if Upazila.objects.count() >= len(upazilas):
            self.stdout.write(f"Geo already loaded ({len(upazilas)} upazilas), skipping.")
            return
        for row in divisions:
            Division.objects.update_or_create(
                id=int(row["id"]), defaults={"name_en": row["name"], "name_bn": row["bn_name"]}
            )
        for row in districts:
            District.objects.update_or_create(
                id=int(row["id"]),
                defaults={
                    "division_id": int(row["division_id"]),
                    "name_en": row["name"],
                    "name_bn": row["bn_name"],
                    "lat": to_decimal(row.get("lat")),
                    "lng": to_decimal(row.get("lon")),
                },
            )
        for row in upazilas:
            Upazila.objects.update_or_create(
                id=int(row["id"]),
                defaults={
                    "district_id": int(row["district_id"]),
                    "name_en": row["name"],
                    "name_bn": row["bn_name"],
                },
            )
        self.stdout.write(f"Geo: {len(divisions)} divisions, {len(districts)} districts, {len(upazilas)} upazilas.")

    # ---------- crops ----------
    def seed_crops(self):
        rows = json.loads((SEED_DIR / "crops.json").read_text(encoding="utf-8"))
        for row in rows:
            code = row.pop("code")
            Crop.objects.update_or_create(code=code, defaults=row)
        self.stdout.write(f"Crops: {len(rows)}.")

    # ---------- demo ----------
    def seed_demo(self):
        password = os.getenv("DEMO_PASSWORD", "")
        if len(password) < 8:
            raise CommandError("Set DEMO_PASSWORD (8+ characters) in backend/.env before seeding demo data.")

        officer_upazila = Upazila.objects.get(
            name_en=DEMO_OFFICER_AREA[1], district__name_en=DEMO_OFFICER_AREA[0]
        )
        self.make_user("demo_admin", password, "ডেমো অ্যাডমিন", Profile.Role.ADMIN, None)
        officer = self.make_user(
            "demo_officer", password, "রাশেদুল করিম", Profile.Role.OFFICER, officer_upazila
        )

        Farmer.objects.filter(is_demo=True).delete()  # also removes their plans and advisories
        season, year = current_season(), season_year()
        crops = {c.code: c for c in Crop.objects.filter(is_active=True)}
        rng = random.Random(2026)

        for district_en, upazila_en, hot_crop in DEMO_AREAS:
            upazila = Upazila.objects.get(name_en=upazila_en, district__name_en=district_en)
            production: dict[str, Decimal] = {}
            for _ in range(FARMERS_PER_AREA):
                is_officer_area = upazila == officer_upazila
                farmer = Farmer.objects.create(
                    name=rng.choice(FARMER_NAMES),
                    upazila=upazila,
                    village=rng.choice(VILLAGES),
                    registered_by=officer if is_officer_area and rng.random() < 0.6 else None,
                    is_demo=True,
                )
                code = hot_crop if rng.random() < 0.55 else rng.choice(OTHER_CROPS)
                crop = crops[code]
                area = Decimal(rng.choice(["0.5", "1", "1.5", "2", "2.5", "3", "4", "5"]))
                Plan.objects.create(
                    farmer=farmer,
                    crop=crop,
                    season=season,
                    year=year,
                    area_bigha=area,
                    land_type=rng.choice(["high", "medium"]),
                    has_irrigation=rng.random() < 0.8,
                    previous_crop=crops[hot_crop] if rng.random() < 0.5 else None,
                    source=Plan.Source.OFFICER if farmer.registered_by else Plan.Source.SELF,
                )
                production[code] = production.get(code, Decimal("0")) + area * crop.yield_ton_per_bigha

            for code, crop in crops.items():
                if season not in crop.seasons:
                    continue
                planned = production.get(code, Decimal("0"))
                if code == hot_crop:
                    demand = planned * Decimal("0.70")  # demo: about 40% oversupply
                else:
                    room = Decimal(SAFE_ROOM_BIGHA.get(code, DEFAULT_ROOM_BIGHA))
                    demand = planned * Decimal("1.10") + crop.yield_ton_per_bigha * room
                DemandBaseline.objects.update_or_create(
                    upazila=upazila,
                    crop=crop,
                    season=season,
                    defaults={
                        "demand_tonnes": demand.quantize(Decimal("0.01")),
                        "source": "Demo estimate, scaled to demo farmers",
                    },
                )
            self.stdout.write(f"Demo area: {upazila_en}, {district_en} ({FARMERS_PER_AREA} farmers, hot crop: {hot_crop}).")

    def make_user(self, username, password, full_name, role, upazila):
        user, _ = User.objects.get_or_create(username=username)
        user.set_password(password)
        user.is_staff = False
        user.is_superuser = False
        user.save()
        Profile.objects.update_or_create(
            user=user,
            defaults={"full_name": full_name, "role": role, "upazila": upazila, "is_demo": True},
        )
        return user
