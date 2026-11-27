import json
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Profile
from apps.ai.router import AIResult
from apps.crops.models import Crop
from apps.crops.seasons import current_season
from apps.farmers.models import Plan
from apps.geo.models import District, Division, Upazila


class SurveyTests(TestCase):
    def setUp(self):
        division = Division.objects.create(name_bn="রাজশাহী", name_en="Rajshahi")
        district = District.objects.create(division=division, name_bn="বগুড়া", name_en="Bogura")
        self.upazila = Upazila.objects.create(district=district, name_bn="শিবগঞ্জ", name_en="Shibganj")
        for code, bn in (("potato", "আলু"), ("maize", "ভুট্টা")):
            Crop.objects.create(code=code, name_bn=bn, name_en=code, seasons=[current_season()], yield_ton_per_bigha=Decimal("2"))
        user = User.objects.create_user("saao1", password="strong-pass-123")
        Profile.objects.create(user=user, role="officer", full_name="SAAO", upazila=self.upazila)
        self.client = APIClient()
        self.client.force_authenticate(user)

    def test_parse_keeps_only_known_crops_and_sane_areas(self):
        fake = json.dumps({"entries": [
            {"name": "রহিম মিয়া", "village": "পূর্বপাড়া", "crop_code": "potato", "area_bigha": 2},
            {"name": "করিম", "crop_code": "tea", "area_bigha": 1},
            {"name": "সালমা", "crop_code": "maize", "area_bigha": 5000},
        ]})
        with patch("apps.planning.survey.generate", return_value=AIResult(text=fake, provider="test")):
            data = self.client.post("/api/officer/survey/parse/", {"text": "রহিম মিয়া দুই বিঘা আলু"}, format="json").data
        self.assertEqual([e["crop_code"] for e in data["entries"]], ["potato", "maize"])
        self.assertIsNone(data["entries"][1]["area_bigha"])

    def test_save_creates_plans_in_the_officers_upazila(self):
        body = {"source": "voice", "entries": [{"name": "রহিম মিয়া", "crop_code": "potato", "area_bigha": "2.5"}]}
        response = self.client.post("/api/officer/survey/save/", body, format="json")
        self.assertEqual(response.status_code, 201)
        plan = Plan.objects.get()
        self.assertEqual(plan.farmer.upazila, self.upazila)
        self.assertEqual(plan.source, "voice")

    def test_rule_parser_handles_the_sample_text_without_ai(self):
        from apps.ai.router import AIUnavailable

        Crop.objects.create(code="mustard", name_bn="সরিষা", name_en="Mustard", seasons=[current_season()], yield_ton_per_bigha=Decimal("0.4"))
        text = "রহিম মিয়া, পূর্বপাড়া, দুই বিঘা আলু, সেচ আছে। করিম শেখ, দক্ষিণপাড়া, দেড় বিঘা ভুট্টা। সালমা বেগম পঞ্চাশ শতক জমিতে সরিষা লাগাবেন।"
        with patch("apps.planning.survey.generate", side_effect=AIUnavailable("down")):
            data = self.client.post("/api/officer/survey/parse/", {"text": text}, format="json").data
        got = [(e["name"], e["crop_code"], e["area_bigha"]) for e in data["entries"]]
        self.assertEqual(got, [("রহিম মিয়া", "potato", 2.0), ("করিম শেখ", "maize", 1.5), ("সালমা বেগম", "mustard", 1.52)])
        self.assertFalse(data["ai"])
