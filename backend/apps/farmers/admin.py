from django.contrib import admin
from .models import Farmer, Plan
class PlanInline(admin.TabularInline):
    model = Plan
    extra = 0
@admin.register(Farmer)
class FarmerAdmin(admin.ModelAdmin):
    list_display = ("name", "upazila", "village", "registered_by", "created_at")
    list_filter = ("upazila__district__division",)
    search_fields = ("name", "village", "upazila__name_en")
    inlines = [PlanInline]
@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ("farmer", "crop", "area_bigha", "season", "year", "source", "status")
    list_filter = ("season", "year", "source", "status", "crop")
    search_fields = ("farmer__name",)