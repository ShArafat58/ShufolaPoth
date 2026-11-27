"""Farmers and their crop plans for a season."""
import uuid
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from apps.crops.models import LandType, Season
class Farmer(models.Model):
    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    name = models.CharField(max_length=120)
    upazila = models.ForeignKey("geo.Upazila", on_delete=models.PROTECT, related_name="farmers")
    village = models.CharField(max_length=120, blank=True)
    registered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="registered_farmers",
    )
    is_demo = models.BooleanField(default=False, help_text="Generated demo data; reset by the seed command.")
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering = ["-created_at"]
    def __str__(self) -> str:
        return self.name
class Plan(models.Model):
    class Source(models.TextChoices):
        SELF = "self", "Farmer (self)"
        OFFICER = "officer", "Officer form"
        VOICE = "voice", "Officer voice survey"
    class Status(models.TextChoices):
        PLANNED = "planned", "Planned"
        CHANGED = "changed", "Changed after advice"
    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name="plans")
    crop = models.ForeignKey("crops.Crop", on_delete=models.PROTECT, related_name="plans")
    season = models.CharField(max_length=10, choices=Season.choices)
    year = models.PositiveSmallIntegerField()
    area_bigha = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        validators=[MinValueValidator(0.01), MaxValueValidator(1000)],
    )
    land_type = models.CharField(max_length=10, choices=LandType.choices, blank=True)
    has_irrigation = models.BooleanField(null=True, blank=True)
    previous_crop = models.ForeignKey(
        "crops.Crop", on_delete=models.SET_NULL, null=True, blank=True, related_name="+"
    )
    source = models.CharField(max_length=10, choices=Source.choices, default=Source.SELF)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PLANNED)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["crop", "season", "year"])]
    def __str__(self) -> str:
        return f"{self.farmer.name}: {self.area_bigha} bigha {self.crop.name_en}"