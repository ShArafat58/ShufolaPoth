"""Bangladesh administrative areas: Division > District > Upazila."""
from django.db import models
class Division(models.Model):
    name_bn = models.CharField(max_length=100)
    name_en = models.CharField(max_length=100)
    class Meta:
        ordering = ["name_en"]
    def __str__(self) -> str:
        return self.name_en
class District(models.Model):
    division = models.ForeignKey(Division, on_delete=models.CASCADE, related_name="districts")
    name_bn = models.CharField(max_length=100)
    name_en = models.CharField(max_length=100)
    lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    class Meta:
        ordering = ["name_en"]
    def __str__(self) -> str:
        return self.name_en
class Upazila(models.Model):
    district = models.ForeignKey(District, on_delete=models.CASCADE, related_name="upazilas")
    name_bn = models.CharField(max_length=100)
    name_en = models.CharField(max_length=100)
    class Meta:
        ordering = ["name_en"]
    def __str__(self) -> str:
        return f"{self.name_en}, {self.district.name_en}"