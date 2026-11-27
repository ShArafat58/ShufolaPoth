from rest_framework import serializers

from .models import Crop


class CropSerializer(serializers.ModelSerializer):
    class Meta:
        model = Crop
        fields = [
            "code",
            "name_bn",
            "name_en",
            "icon",
            "seasons",
            "yield_ton_per_bigha",
            "suitable_land_types",
            "needs_irrigation",
            "avg_price_tk_per_kg",
        ]