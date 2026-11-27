from django.urls import path

from . import views

urlpatterns = [
    path("plans/", views.FarmerPlanCreate.as_view(), name="farmer-plan-create"),
    path("<uuid:public_id>/", views.FarmerSummary.as_view(), name="farmer-summary"),
    path("<uuid:public_id>/advisories/<int:advisory_id>/", views.AdvisoryAnswer.as_view(), name="advisory-answer"),
    path("<uuid:public_id>/advice/", views.FarmerAdvice.as_view(), name="farmer-advice"),
]
