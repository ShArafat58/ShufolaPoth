from django.conf import settings
from django.db import models
class Advisory(models.Model):
    class Status(models.TextChoices):
        SENT = "sent", "Sent"
        ACCEPTED = "accepted", "Accepted"
        DECLINED = "declined", "Declined"
    farmer = models.ForeignKey("farmers.Farmer", on_delete=models.CASCADE, related_name="advisories")
    plan = models.ForeignKey("farmers.Plan", on_delete=models.SET_NULL, null=True, blank=True, related_name="advisories")
    # Optional: a "move X bigha from crop A to crop B" advice. A plain message leaves these empty.
    from_crop = models.ForeignKey("crops.Crop", on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    to_crop = models.ForeignKey("crops.Crop", on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    area_bigha = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    # Same id for every copy of one officer message sent to a group of farmers.
    batch = models.UUIDField(null=True, blank=True, db_index=True)
    # Who the officer meant: all farmers of the upazila, farmers of one crop, or one farmer.
    # Farmers who join later get the latest "all" and matching "crop" messages too.
    audience = models.CharField(max_length=10, default="farmer")
    audience_crop = models.CharField(max_length=50, blank=True)
    reason_bn = models.TextField()
    reason_en = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.SENT)
    sent_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="+")
    created_at = models.DateTimeField(auto_now_add=True)
    responded_at = models.DateTimeField(null=True, blank=True)
