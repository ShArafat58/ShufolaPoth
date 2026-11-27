from decimal import Decimal

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Profile
from apps.crops.models import Crop, DemandBaseline
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan
from apps.geo.models import District, Division, Upazila


class AdminTests(TestCase):
    def setUp(self):
        division = Division.objects.create(name_bn="রাজশাহী", name_en="Rajshahi")
        district = District.objects.create(division=division, name_bn="বগুড়া", name_en="Bogura", lat=Decimal("24.8"), lng=Decimal("89.3"))
        self.upazila = Upazila.objects.create(district=district, name_bn="শিবগঞ্জ", name_en="Shibganj")
        self.potato = Crop.objects.create(code="potato", name_bn="আলু", name_en="Potato", seasons=[current_season()], yield_ton_per_bigha=Decimal("2"))
        DemandBaseline.objects.create(upazila=self.upazila, crop=self.potato, season=current_season(), demand_tonnes=Decimal("10"))
        f = Farmer.objects.create(name="Rahim", upazila=self.upazila)
        Plan.objects.create(farmer=f, crop=self.potato, season=current_season(), year=season_year(), area_bigha=Decimal("10"))
        admin = User.objects.create_user("boss", password="strong-pass-123")
        Profile.objects.create(user=admin, role="admin", full_name="Admin")
        officer = User.objects.create_user("saao", password="strong-pass-123")
        Profile.objects.create(user=officer, role="officer", full_name="SAAO", upazila=self.upazila)
        self.admin, self.officer = admin, officer

    def test_overview_shows_hotspot_and_map(self):
        c = APIClient()
        c.force_authenticate(self.admin)
        data = c.get("/api/manage/overview/").data
        self.assertEqual(data["totals"]["hot_upazilas"], 1)
        self.assertEqual(data["hotspots"][0]["crop_code"], "potato")
        self.assertEqual(data["map"][0]["risk"], "high")
        self.assertEqual(len(data["trend"]), 14)

    def test_officer_cannot_open_admin(self):
        c = APIClient()
        c.force_authenticate(self.officer)
        self.assertEqual(c.get("/api/manage/overview/").status_code, 403)

    def test_demand_update_changes_the_meter(self):
        c = APIClient()
        c.force_authenticate(self.admin)
        c.post("/api/manage/demand/", {"upazila": self.upazila.id, "items": [{"crop_code": "potato", "demand_tonnes": 40}]}, format="json")
        item = c.get(f"/api/manage/demand/?upazila={self.upazila.id}").data["items"][0]
        self.assertEqual(item["demand_tonnes"], 40.0)
        self.assertEqual(item["risk"], "low")  # 20 t planned vs 40 t demand
