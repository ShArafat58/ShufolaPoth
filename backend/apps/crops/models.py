"""Crops and per-upazila demand used by the crowd meter."""
from django.db import models
class Season(models.TextChoices):
    RABI = "rabi", "Rabi (রবি)"
    KHARIF1 = "kharif1", "Kharif-1 (খরিপ-১)"
    KHARIF2 = "kharif2", "Kharif-2 (খরিপ-২)"
class LandType(models.TextChoices):
    HIGH = "high", "High (উঁচু)"
    MEDIUM = "medium", "Medium (মাঝারি)"
    LOW = "low", "Low (নিচু)"
class Crop(models.Model):
    code = models.SlugField(unique=True)
    name_bn = models.CharField(max_length=60)
    name_en = models.CharField(max_length=60)
    icon = models.CharField(max_length=8, blank=True)
    seasons = models.JSONField(default=list, help_text='e.g. ["rabi"]')
    yield_ton_per_bigha = models.DecimalField(max_digits=6, decimal_places=3)
    suitable_land_types = models.JSONField(default=list, help_text='e.g. ["high","medium"]')
    needs_irrigation = models.BooleanField(default=False)
    avg_price_tk_per_kg = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    class Meta:
        ordering = ["name_en"]
    def __str__(self) -> str:
        return f"{self.icon} {self.name_en}".strip()
class DemandBaseline(models.Model):
    """Expected local demand (tonnes) for one crop in one upazila and season."""
    upazila = models.ForeignKey("geo.Upazila", on_delete=models.CASCADE, related_name="demands")
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name="demands")
    season = models.CharField(max_length=10, choices=Season.choices)
    demand_tonnes = models.DecimalField(max_digits=12, decimal_places=2)
    source = models.CharField(max_length=200, blank=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["upazila", "crop", "season"], name="uniq_demand_upazila_crop_season")
        ]
    def __str__(self) -> str:
        return f"{self.crop.name_en} @ {self.upazila.name_en} ({self.season})"