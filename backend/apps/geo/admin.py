from django.contrib import admin
from .models import District, Division, Upazila
@admin.register(Division)
class DivisionAdmin(admin.ModelAdmin):
    list_display = ("id", "name_en", "name_bn")
    search_fields = ("name_en", "name_bn")
@admin.register(District)
class DistrictAdmin(admin.ModelAdmin):
    list_display = ("id", "name_en", "name_bn", "division")
    list_filter = ("division",)
    search_fields = ("name_en", "name_bn")
@admin.register(Upazila)
class UpazilaAdmin(admin.ModelAdmin):
    list_display = ("id", "name_en", "name_bn", "district")
    list_filter = ("district__division",)
    search_fields = ("name_en", "name_bn")