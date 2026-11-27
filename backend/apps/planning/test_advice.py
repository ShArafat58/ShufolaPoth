from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Profile
from apps.ai.router import AIUnavailable
from apps.crops.models import Crop, DemandBaseline
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan
from apps.geo.models import District, Division, Upazila
from apps.planning.models import Advisory


class AdviceFlowTests(TestCase):
    def setUp(self):
        division = Division.objects.create(name_bn="রাজশাহী", name_en="Rajshahi")
        district = District.objects.create(division=division, name_bn="বগুড়া", name_en="Bogura")
        self.upazila = Upazila.objects.create(district=district, name_bn="শিবগঞ্জ", name_en="Shibganj")
        self.other = Upazila.objects.create(district=district, name_bn="সদর", name_en="Sadar")
        season = current_season()
        self.potato = Crop.objects.create(code="potato", name_bn="আলু", name_en="Potato", seasons=[season], yield_ton_per_bigha=Decimal("2"))
        self.maize = Crop.objects.create(code="maize", name_bn="ভুট্টা", name_en="Maize", seasons=[season], yield_ton_per_bigha=Decimal("1"))
        DemandBaseline.objects.create(upazila=self.upazila, crop=self.potato, season=season, demand_tonnes=Decimal("20"))
        DemandBaseline.objects.create(upazila=self.upazila, crop=self.maize, season=season, demand_tonnes=Decimal("10"))
        for name, bigha in (("Rahim", "10"), ("Karim", "5")):
            f = Farmer.objects.create(name=name, upazila=self.upazila)
            Plan.objects.create(farmer=f, crop=self.potato, season=season, year=season_year(), area_bigha=Decimal(bigha))
        outsider = Farmer.objects.create(name="Outside", upazila=self.other)
        Plan.objects.create(farmer=outsider, crop=self.potato, season=season, year=season_year(), area_bigha=Decimal("3"))
        user = User.objects.create_user("saao", password="strong-pass-123")
        Profile.objects.create(user=user, role="officer", full_name="SAAO", upazila=self.upazila)
        self.client = APIClient()
        self.client.force_authenticate(user)

    def test_balance_plan_moves_the_excess(self):
        plan = self.client.get("/api/officer/balance/").data["plan"]
        # 15 bigha x 2 t = 30 t vs 20 t demand -> 10 t / 2 = 5 bigha too much
        self.assertEqual(plan[0]["crop_code"], "potato")
        self.assertEqual(plan[0]["excess_bigha"], 5.0)
        self.assertEqual(plan[0]["moves"][0]["crop_code"], "maize")
        self.assertEqual([f["suggest_bigha"] for f in plan[0]["farmers"]], [3.5, 1.5])

    def test_send_to_crop_group_stays_in_own_upazila_and_new_farmers_get_it(self):
        with patch("apps.planning.advice_views.generate", side_effect=AIUnavailable("down")):
            draft = self.client.post("/api/officer/advice/draft/", {"note": "আলু কম লাগান", "target": {"type": "crop", "crop_code": "potato"}}, format="json").data
        self.assertEqual(draft["message_bn"], "আলু কম লাগান")
        sent = self.client.post(
            "/api/officer/advice/send/",
            {"message_bn": "আলু একটু কম লাগান, ভুট্টা ভাবুন।", "target": {"type": "crop", "crop_code": "potato"}},
            format="json",
        ).data
        self.assertEqual(sent["sent"], 2)
        self.assertFalse(Advisory.objects.filter(farmer__upazila=self.other).exists())

        anon = APIClient()
        new = anon.post("/api/farmers/plans/", {"name": "Notun", "upazila_id": self.upazila.id, "crop_code": "potato", "area_bigha": 1}, format="json").data
        summary = anon.get(f"/api/farmers/{new['farmer_id']}/").data
        self.assertEqual(summary["advisories"][0]["message_bn"], "আলু একটু কম লাগান, ভুট্টা ভাবুন।")
        answer = anon.post(f"/api/farmers/{new['farmer_id']}/advisories/{summary['advisories'][0]['id']}/", {"status": "accepted"}, format="json")
        self.assertEqual(answer.status_code, 200)
        history = self.client.get("/api/officer/advice/").data["results"]
        self.assertEqual(history[0]["accepted"], 1)


    def test_sample_data_add_and_remove(self):
        added = self.client.post("/api/officer/sample-data/", {"action": "add"}, format="json").data
        self.assertEqual(added["added"], 12)
        self.assertEqual(self.client.get("/api/officer/dashboard/").data["sample_count"], 12)
        removed = self.client.post("/api/officer/sample-data/", {"action": "remove"}, format="json").data
        self.assertEqual(removed["removed"], 12)
        market = self.client.get("/api/officer/market/").data["items"]
        self.assertEqual({i["crop_code"] for i in market}, {"potato", "maize"})
