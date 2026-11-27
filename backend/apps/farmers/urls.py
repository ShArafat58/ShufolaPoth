from django.urls import path

from . import views

urlpatterns = [
    path("plans/", views.FarmerPlanCreate.as_view(), name="farmer-plan-create"),
    path("<uuid:public_id>/", views.FarmerSummary.as_view(), name="farmer-summary"),
]