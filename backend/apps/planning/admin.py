from django.contrib import admin
from .models import Advisory
@admin.register(Advisory)
class AdvisoryAdmin(admin.ModelAdmin):
    list_display = ("farmer", "from_crop", "to_crop", "area_bigha", "status", "sent_by", "created_at")
    list_filter = ("status",)
    search_fields = ("farmer__name",)