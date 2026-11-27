"""Cascading dropdown data: divisions -> districts -> upazilas."""
from rest_framework.generics import ListAPIView

from .models import District, Division, Upazila
from .serializers import DistrictSerializer, DivisionSerializer, UpazilaSerializer


class DivisionList(ListAPIView):
    serializer_class = DivisionSerializer
    pagination_class = None
    queryset = Division.objects.order_by("name_en")


class DistrictList(ListAPIView):
    """GET /api/geo/districts/?division=<id>"""

    serializer_class = DistrictSerializer
    pagination_class = None

    def get_queryset(self):
        qs = District.objects.order_by("name_en")
        division = self.request.query_params.get("division")
        return qs.filter(division_id=division) if division and division.isdigit() else qs.none()


class UpazilaList(ListAPIView):
    """GET /api/geo/upazilas/?district=<id>"""

    serializer_class = UpazilaSerializer
    pagination_class = None

    def get_queryset(self):
        qs = Upazila.objects.order_by("name_en")
        district = self.request.query_params.get("district")
        return qs.filter(district_id=district) if district and district.isdigit() else qs.none()