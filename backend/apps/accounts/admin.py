from django.contrib import admin
from .models import Profile
@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "user", "role", "upazila", "is_demo", "created_at")
    list_filter = ("role", "is_demo")
    search_fields = ("full_name", "user__username")