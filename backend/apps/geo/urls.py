from django.urls import path

from . import views

urlpatterns = [
    path("divisions/", views.DivisionList.as_view(), name="geo-divisions"),
    path("districts/", views.DistrictList.as_view(), name="geo-districts"),
    path("upazilas/", views.UpazilaList.as_view(), name="geo-upazilas"),
]