from decimal import Decimal

from rest_framework import serializers

from apps.crops.models import Crop, LandType
from apps.crops.seasons import current_season
from apps.geo.models import Upazila


class FarmerPlanCreateSerializer(serializers.Serializer):
    """What a farmer sends from the public form (no login)."""

    name = serializers.CharField(min_length=2, max_length=120, trim_whitespace=True)
    upazila_id = serializers.PrimaryKeyRelatedField(queryset=Upazila.objects.all(), source="upazila")
    village = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    crop_code = serializers.SlugRelatedField(slug_field="code", queryset=Crop.objects.filter(is_active=True), source="crop")
    area_bigha = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal("0.1"), max_value=Decimal("1000"))
    land_type = serializers.ChoiceField(choices=LandType.choices, required=False, allow_blank=True, default="")
    has_irrigation = serializers.BooleanField(required=False, allow_null=True, default=None)
    previous_crop_code = serializers.SlugRelatedField(
        slug_field="code", queryset=Crop.objects.all(), source="previous_crop", required=False, allow_null=True, default=None
    )

    def validate_crop_code(self, crop):
        if current_season() not in crop.seasons:
            raise serializers.ValidationError("This crop is not sown in the current season.")
        return crop