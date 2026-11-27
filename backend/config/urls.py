"""Root URL configuration for ShufolaPoth."""
from django.contrib import admin
from django.urls import include, path

from config.views import health

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health, name="health"),
    path("api/geo/", include("apps.geo.urls")),
    path("api/crops/", include("apps.crops.urls")),
    path("api/farmers/", include("apps.farmers.urls")),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/officer/", include("apps.planning.urls")),
    path("api/manage/", include("apps.planning.admin_urls")),
]