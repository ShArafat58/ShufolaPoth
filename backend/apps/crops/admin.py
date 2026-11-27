from django.contrib import admin
from .models import Crop, DemandBaseline
@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ("code", "icon", "name_en", "name_bn", "yield_ton_per_bigha", "is_active")
    list_filter = ("is_active",)
    search_fields = ("code", "name_en", "name_bn")
@admin.register(DemandBaseline)
class DemandBaselineAdmin(admin.ModelAdmin):
    list_display = ("crop", "upazila", "season", "demand_tonnes")
    list_filter = ("season", "crop")
    search_fields = ("upazila__name_en", "crop__name_en")