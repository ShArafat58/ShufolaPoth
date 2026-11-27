from django.urls import path

from . import views

urlpatterns = [
    path("dashboard/", views.OfficerDashboard.as_view(), name="officer-dashboard"),
    path("farmers/", views.OfficerFarmers.as_view(), name="officer-farmers"),
]
