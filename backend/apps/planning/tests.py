from decimal import Decimal

from django.test import TestCase

from apps.crops.models import Crop, DemandBaseline
from apps.farmers.models import Farmer, Plan
from apps.geo.models import District, Division, Upazila
from apps.planning.engine.crowd import alternatives, risk_from_ratio, risk_from_share, upazila_crowd


class CrowdEngineTests(TestCase):
    def setUp(self):
        division = Division.objects.create(name_bn="রাজশাহী", name_en="Rajshahi")
        district = District.objects.create(division=division, name_bn="বগুড়া", name_en="Bogura")
        self.upazila = Upazila.objects.create(district=district, name_bn="শিবগঞ্জ", name_en="Shibganj")
        common = {"seasons": ["rabi"], "suitable_land_types": ["high", "medium"]}
        self.potato = Crop.objects.create(code="potato", name_bn="আলু", name_en="Potato", yield_ton_per_bigha=Decimal("2.8"), needs_irrigation=True, **common)
        self.maize = Crop.objects.create(code="maize", name_bn="ভুট্টা", name_en="Maize", yield_ton_per_bigha=Decimal("1.2"), needs_irrigation=True, **common)
        self.pumpkin = Crop.objects.create(code="sweet_pumpkin", name_bn="মিষ্টিকুমড়া", name_en="Sweet Pumpkin", yield_ton_per_bigha=Decimal("2.0"), **common)
        DemandBaseline.objects.create(upazila=self.upazila, crop=self.potato, season="rabi", demand_tonnes=Decimal("28"))
        DemandBaseline.objects.create(upazila=self.upazila, crop=self.maize, season="rabi", demand_tonnes=Decimal("24"))

    def plan(self, crop, bigha):
        farmer = Farmer.objects.create(name="Test", upazila=self.upazila)
        Plan.objects.create(farmer=farmer, crop=crop, season="rabi", year=2027, area_bigha=Decimal(bigha))

    def test_thresholds(self):
        self.assertEqual(risk_from_ratio(0.9), "low")
        self.assertEqual(risk_from_ratio(1.0), "mid")
        self.assertEqual(risk_from_ratio(1.43), "high")
        self.assertEqual(risk_from_share(0.5), "high")
        self.assertEqual(risk_from_share(0.1), "low")

    def test_potato_oversupply_is_high_risk(self):
        self.plan(self.potato, "15")  # 15 x 2.8 = 42 t vs 28 t demand -> 150%
        crowd = upazila_crowd(self.upazila.id, "rabi", 2027)
        self.assertEqual(crowd["potato"].risk, "high")
        self.assertAlmostEqual(crowd["potato"].ratio, 1.5, places=2)
        self.assertEqual(crowd["maize"].risk, "low")

    def test_few_plans_use_the_country_signal(self):
        self.plan(self.pumpkin, "2")
        crowd = upazila_crowd(self.upazila.id, "rabi", 2027)
        self.assertEqual(crowd["sweet_pumpkin"].basis, "national")
        self.assertEqual(crowd["sweet_pumpkin"].risk, "mid")
        self.assertTrue(crowd["sweet_pumpkin"].national["url"].startswith("https://"))

    def test_share_risk_is_never_below_the_country_signal(self):
        DemandBaseline.objects.all().delete()
        for _ in range(5):
            self.plan(self.maize, "4")
        self.plan(self.potato, "1")  # small local share, but the country already has too much potato
        crowd = upazila_crowd(self.upazila.id, "rabi", 2027)
        self.assertEqual(crowd["potato"].basis, "share")
        self.assertEqual(crowd["potato"].risk, "high")
        self.assertEqual(crowd["maize"].risk, "high")  # 95% of local area

    def test_alternatives_skip_crops_that_need_water(self):
        self.plan(self.potato, "15")
        crowd = upazila_crowd(self.upazila.id, "rabi", 2027)
        picks = alternatives(crowd, "potato", land_type="medium", has_irrigation=False)
        self.assertEqual([p.crop_code for p in picks], ["sweet_pumpkin"])


class AdviceTests(TestCase):
    SUMMARY = {
        "farmer": {"name": "Rahim", "upazila": {"name_bn": "শিবগঞ্জ", "name_en": "Shibganj"}, "district": {"name_bn": "বগুড়া", "name_en": "Bogura"}},
        "plan": {"crop_name_bn": "আলু", "crop_name_en": "Potato", "area_bigha": 5.0, "season": "rabi", "land_type": "", "has_irrigation": True},
        "crowd": {"risk": "high", "basis": "demand", "ratio": 1.5, "farmers": 12, "national": {"reason_bn": "জোগান বেশি।", "reason_en": "Too much supply."}},
        "alternatives": [{"name_bn": "ভুট্টা", "name_en": "Maize", "risk": "low", "room_bigha": 20.0, "national": {"reason_bn": "চাহিদা আছে।", "reason_en": "Demand is steady."}}],
    }

    def test_facts_suggest_moving_half_of_a_high_risk_plan(self):
        from apps.planning.advice import build_facts

        facts = build_facts(self.SUMMARY, "bn")
        self.assertEqual(facts["suggest_move_bigha"], 2.5)
        self.assertEqual(facts["local_percent_of_demand"], 150)
        self.assertEqual(facts["alternatives"][0]["crop"], "ভুট্টা")

    def test_rules_text_when_no_ai_is_configured(self):
        from unittest.mock import patch

        from apps.ai.router import AIUnavailable
        from apps.planning.advice import farmer_advice

        with patch("apps.planning.advice.generate", side_effect=AIUnavailable("down")):
            bn = farmer_advice(self.SUMMARY, "bn")
            en = farmer_advice(self.SUMMARY, "en")
        self.assertEqual(bn["source"], "rules")
        self.assertIn("২.৫ বিঘায় ভুট্টা", bn["text"])
        self.assertIn("150%", en["text"])


class NumberGuardTests(TestCase):
    def test_made_up_numbers_are_caught(self):
        from apps.planning.advice import has_only_known_numbers

        facts = {"area_bigha": 5.0, "suggest_move_bigha": 2.5, "national_market": "প্রায় ৯০ লাখ টন"}
        self.assertTrue(has_only_known_numbers("৫ বিঘার মধ্যে ২.৫ বিঘায়, চাহিদা ৯০ লাখ টন", facts))
        self.assertFalse(has_only_known_numbers("দাম ৩৫ টাকা হবে", facts))
