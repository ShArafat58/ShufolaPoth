"""Officer field survey: voice -> text -> editable entries -> saved farmer plans."""
import json
from decimal import Decimal
import re

from django.db import transaction
from rest_framework import serializers, status
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from apps.accounts.permissions import IsOfficer
from apps.ai.prompts import survey_parse_messages
from apps.ai.router import AIUnavailable, generate
from apps.ai.voice import VoiceError, transcribe
from apps.crops.models import Crop, LandType
from apps.crops.seasons import current_season, season_year
from apps.farmers.models import Farmer, Plan

MAX_ENTRIES = 30


class SurveyThrottle(UserRateThrottle):
    rate = "60/hour"


def season_crops() -> list[Crop]:
    season = current_season()
    return [c for c in Crop.objects.filter(is_active=True).order_by("id") if season in c.seasons]


BN_TO_LATIN = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
NUMBER_WORDS = {
    "আধা": 0.5, "এক": 1, "দেড়": 1.5, "দুই": 2, "আড়াই": 2.5, "তিন": 3, "চার": 4, "পাঁচ": 5, "ছয়": 6, "সাত": 7,
    "আট": 8, "নয়": 9, "দশ": 10, "বারো": 12, "পনেরো": 15, "বিশ": 20, "পঁচিশ": 25, "ত্রিশ": 30, "চল্লিশ": 40, "পঞ্চাশ": 50,
    "ষাট": 60, "সত্তর": 70, "আশি": 80, "নব্বই": 90, "একশ": 100,
}
UNIT_TO_BIGHA = {"বিঘা": 1, "শতক": 1 / 33, "শতাংশ": 1 / 33, "ডেসিমেল": 1 / 33, "কাঠা": 1 / 20, "একর": 3}
AMOUNT = re.compile(
    r"(সাড়ে\s+)?(\d+(?:\.\d+)?|" + "|".join(sorted(NUMBER_WORDS, key=len, reverse=True)) + r")\s*(" + "|".join(UNIT_TO_BIGHA) + ")"
)


def crop_lookup(crops: dict[str, Crop]) -> dict[str, str]:
    """Bangla/English names and codes -> crop code (longest names first when matching)."""
    names = {}
    for code, crop in crops.items():
        for name in {crop.name_bn, crop.name_en.lower(), code, crop.name_bn.split()[0]}:
            names[name] = code
    return names


def rule_based_entries(text: str, crops: dict[str, Crop]) -> list[dict]:
    """Simple parser for sentences like "রহিম মিয়া, পূর্বপাড়া, দুই বিঘা আলু". Used when AI finds nothing."""
    names = crop_lookup(crops)
    out = []
    for sentence in re.split(r"[।\n.;]+", text.translate(BN_TO_LATIN)):
        sentence = sentence.strip()
        amount = AMOUNT.search(sentence)
        crop_name = next((n for n in sorted(names, key=len, reverse=True) if n and n in sentence.lower()), None)
        if not amount or not crop_name:
            continue
        half, number, unit = amount.groups()
        value = float(number) if number[0].isdigit() else NUMBER_WORDS[number]
        area = round((value + (0.5 if half else 0)) * UNIT_TO_BIGHA[unit], 2)
        before = sentence[: amount.start()].strip(" ,")
        parts = [p.strip() for p in before.split(",") if p.strip()]
        name = parts[0] if parts else ""
        name = re.split(r"\s+(?:এর|জমিতে|তার)\b", name)[0].strip()
        if not name:
            continue
        out.append({"name": name, "village": parts[1] if len(parts) > 1 else "", "crop_code": names[crop_name],
                    "area_bigha": area, "land_type": "", "has_irrigation": True if "সেচ আছে" in sentence else None})
    return out


def clean_entries(raw: list, crops: dict[str, Crop]) -> list[dict]:
    """Keep only entries with a known crop and a sane area; never trust the model blindly."""
    out = []
    for item in raw[:MAX_ENTRIES]:
        if not isinstance(item, dict):
            continue
        code = str(item.get("crop_code") or item.get("crop") or "").strip()
        code = crop_lookup(crops).get(code.lower(), code) if code not in crops else code
        try:
            area = round(float(item.get("area_bigha") or 0), 2)
        except (TypeError, ValueError):
            area = 0
        name = re.sub(r"\s+", " ", str(item.get("name", ""))).strip()[:120]
        if code not in crops or not name:
            continue
        land = item.get("land_type") if item.get("land_type") in LandType.values else ""
        irrigation = item.get("has_irrigation") if isinstance(item.get("has_irrigation"), bool) else None
        out.append(
            {
                "name": name,
                "village": str(item.get("village", "")).strip()[:120],
                "crop_code": code,
                "area_bigha": area if 0.01 <= area <= 1000 else None,
                "land_type": land,
                "has_irrigation": irrigation,
            }
        )
    return out


class SurveyTranscribe(APIView):
    """POST multipart {audio} -> {text}"""

    permission_classes = [IsOfficer]
    parser_classes = [MultiPartParser]
    throttle_classes = [SurveyThrottle]

    def post(self, request):
        audio = request.FILES.get("audio")
        if audio is None:
            return Response({"detail": "no_audio"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            return Response({"text": transcribe(audio)})
        except VoiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


class SurveyParse(APIView):
    """POST {text} -> {entries} (AI). If AI is down: empty list, the officer fills the form by hand."""

    permission_classes = [IsOfficer]
    throttle_classes = [SurveyThrottle]

    def post(self, request):
        text = str(request.data.get("text", "")).strip()[:4000]
        if len(text) < 3:
            return Response({"detail": "no_text"}, status=status.HTTP_400_BAD_REQUEST)
        crops = season_crops()
        by_code = {c.code: c for c in crops}
        entries, ai, ai_down = [], False, False
        try:
            result = generate(
                survey_parse_messages(text, [{"code": c.code, "name_bn": c.name_bn, "name_en": c.name_en} for c in crops]),
                json_mode=True,
                temperature=0,
                max_tokens=1500,
            )
            data = json.loads(result.text)
            raw = data.get("entries") or data.get("farmers") or [] if isinstance(data, dict) else data
            entries = clean_entries(raw if isinstance(raw, list) else [], by_code)
            ai = bool(entries)
        except AIUnavailable:
            ai_down = True
        except (ValueError, AttributeError, TypeError):
            pass
        if not entries:
            entries = clean_entries(rule_based_entries(text, by_code), by_code)
        return Response({"entries": entries, "ai": ai, "ai_down": ai_down})


class EntrySerializer(serializers.Serializer):
    name = serializers.CharField(min_length=2, max_length=120)
    village = serializers.CharField(max_length=120, allow_blank=True, required=False, default="")
    crop_code = serializers.SlugRelatedField(slug_field="code", queryset=Crop.objects.filter(is_active=True), source="crop")
    area_bigha = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal("0.01"), max_value=Decimal("1000"))
    land_type = serializers.ChoiceField(choices=LandType.choices, allow_blank=True, required=False, default="")
    has_irrigation = serializers.BooleanField(allow_null=True, required=False, default=None)

    def validate_crop_code(self, crop):
        if current_season() not in crop.seasons:
            raise serializers.ValidationError("not_this_season")
        return crop


class SaveSerializer(serializers.Serializer):
    entries = EntrySerializer(many=True, allow_empty=False, max_length=MAX_ENTRIES)
    source = serializers.ChoiceField(choices=[Plan.Source.VOICE, Plan.Source.OFFICER], default=Plan.Source.VOICE)


class SurveySave(APIView):
    """POST {entries, source} -> farmers and plans in the officer's own upazila."""

    permission_classes = [IsOfficer]
    throttle_classes = [SurveyThrottle]

    def post(self, request):
        serializer = SaveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        profile = request.user.profile
        season, year = current_season(), season_year()
        with transaction.atomic():
            for e in data["entries"]:
                farmer = Farmer.objects.create(
                    name=e["name"].strip(), village=e["village"].strip(), upazila_id=profile.upazila_id, registered_by=request.user
                )
                Plan.objects.create(
                    farmer=farmer,
                    crop=e["crop"],
                    season=season,
                    year=year,
                    area_bigha=e["area_bigha"],
                    land_type=e["land_type"],
                    has_irrigation=e["has_irrigation"],
                    source=data["source"],
                )
        return Response({"created": len(data["entries"])}, status=status.HTTP_201_CREATED)
