"""Crop list for the current season."""
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Crop
from .seasons import current_season, season_year
from .serializers import CropSerializer


class CurrentSeasonCrops(APIView):
    """GET /api/crops/ -> current season, year and the crops that can be sown now."""

    def get(self, request):
        season = current_season()
        crops = [c for c in Crop.objects.filter(is_active=True).order_by("name_en") if season in c.seasons]
        return Response(
            {
                "season": season,
                "year": season_year(),
                "crops": CropSerializer(crops, many=True).data,
                "all_crops": CropSerializer(Crop.objects.filter(is_active=True).order_by("name_en"), many=True).data,
            }
        )