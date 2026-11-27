from decimal import Decimal

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Profile
from apps.crops.models import Crop
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan
from apps.geo.models import District, Division, Upazila


class OfficerAuthTests(TestCase):
    def setUp(self):
        division = Division.objects.create(name_bn="রাজশাহী", name_en="Rajshahi")
        district = District.objects.create(division=division, name_bn="বগুড়া", name_en="Bogura")
        self.home = Upazila.objects.create(district=district, name_bn="শিবগঞ্জ", name_en="Shibganj")
        self.other = Upazila.objects.create(district=district, name_bn="সদর", name_en="Sadar")
        crop = Crop.objects.create(code="potato", name_bn="আলু", name_en="Potato", seasons=[current_season()], yield_ton_per_bigha=Decimal("2.8"))
        for upazila, name in ((self.home, "Mine"), (self.other, "Not mine")):
            farmer = Farmer.objects.create(name=name, upazila=upazila)
            Plan.objects.create(farmer=farmer, crop=crop, season=current_season(), year=season_year(), area_bigha=Decimal("2"))
        self.client = APIClient()

    def register(self, **extra):
        data = {"full_name": "Karim Uddin", "username": "karim_saao", "password": "strong-pass-123", "upazila_id": self.home.id}
        data.update(extra)
        return self.client.post("/api/auth/register/", data, format="json")

    def test_register_login_and_see_only_own_upazila(self):
        response = self.register()
        self.assertEqual(response.status_code, 201)
        login = self.client.post("/api/auth/login/", {"username": "KARIM_saao", "password": "strong-pass-123"}, format="json")
        self.assertEqual(login.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        farmers = self.client.get("/api/officer/farmers/").data
        self.assertEqual([r["name"] for r in farmers["results"]], ["Mine"])
        dashboard = self.client.get("/api/officer/dashboard/").data
        self.assertEqual(dashboard["totals"]["farmers"], 1)

    def test_wrong_password_and_duplicate_username(self):
        self.register()
        self.assertEqual(self.register().status_code, 400)
        bad = self.client.post("/api/auth/login/", {"username": "karim_saao", "password": "nope-nope"}, format="json")
        self.assertEqual(bad.status_code, 401)

    def test_officer_pages_need_login(self):
        self.assertEqual(self.client.get("/api/officer/dashboard/").status_code, 401)

    def test_demo_login(self):
        user = User.objects.create_user("demo_officer", password="x" * 12)
        Profile.objects.create(user=user, role="officer", full_name="Demo", upazila=self.home, is_demo=True)
        response = self.client.post("/api/auth/demo-login/", {"role": "officer"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["username"], "demo_officer")
