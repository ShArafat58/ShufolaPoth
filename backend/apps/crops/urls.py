from django.urls import path

from .views import CurrentSeasonCrops

urlpatterns = [path("", CurrentSeasonCrops.as_view(), name="crops-current")]