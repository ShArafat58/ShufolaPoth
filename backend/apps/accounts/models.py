"""Role and area for each staff user (admin or agriculture officer)."""
from django.conf import settings
from django.db import models
class Profile(models.Model):
    class Role(models.TextChoices):
        ADMIN = "admin", "Admin"
        OFFICER = "officer", "Agriculture Officer (SAAO)"
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.OFFICER)
    full_name = models.CharField(max_length=120)
    upazila = models.ForeignKey(
        "geo.Upazila", on_delete=models.PROTECT, null=True, blank=True, related_name="officers"
    )
    is_demo = models.BooleanField(default=False, help_text="Demo accounts cannot delete data.")
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self) -> str:
        return f"{self.full_name} ({self.role})"