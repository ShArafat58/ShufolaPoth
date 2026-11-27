"""Advice an officer sends to a farmer to rebalance crops."""
from django.conf import settings
from django.db import models
class Advisory(models.Model):
    class Status(models.TextChoices):
        SENT = "sent", "Sent"
        ACCEPTED = "accepted", "Accepted"
        DECLINED = "declined", "Declined"
    farmer = models.ForeignKey("farmers.Farmer", on_delete=models.CASCADE, related_name="advisories")
    plan = models.ForeignKey(
        "farmers.Plan", on_delete=models.SET_NULL, null=True, blank=True, related_name="advisories"
    )
    from_crop = models.ForeignKey("crops.Crop", on_delete=models.PROTECT, related_name="+")
    to_crop = models.ForeignKey("crops.Crop", on_delete=models.PROTECT, related_name="+")
    area_bigha = models.DecimalField(max_digits=8, decimal_places=2)
    reason_bn = models.TextField()
    reason_en = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.SENT)
    sent_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="+"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    responded_at = models.DateTimeField(null=True, blank=True)
    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "advisories"
    def __str__(self) -> str:
        return f"{self.farmer.name}: {self.from_crop.name_en} -> {self.to_crop.name_en}"