from django.urls import path

from . import views

urlpatterns = [
    path("dashboard/", views.OfficerDashboard.as_view(), name="officer-dashboard"),
    path("farmers/", views.OfficerFarmers.as_view(), name="officer-farmers"),
]

from . import survey  # noqa: E402

urlpatterns += [
    path("survey/transcribe/", survey.SurveyTranscribe.as_view(), name="survey-transcribe"),
    path("survey/parse/", survey.SurveyParse.as_view(), name="survey-parse"),
    path("survey/save/", survey.SurveySave.as_view(), name="survey-save"),
]

from . import advice_views  # noqa: E402

urlpatterns += [
    path("balance/", advice_views.BalancePlanView.as_view(), name="officer-balance"),
    path("advice/recipients/", advice_views.RecipientCount.as_view(), name="advice-recipients"),
    path("advice/draft/", advice_views.DraftMessage.as_view(), name="advice-draft"),
    path("advice/send/", advice_views.SendAdvice.as_view(), name="advice-send"),
    path("advice/", advice_views.AdviceHistory.as_view(), name="advice-history"),
]

from . import starter  # noqa: E402

urlpatterns += [
    path("market/", starter.MarketPicture.as_view(), name="officer-market"),
    path("sample-data/", starter.SampleData.as_view(), name="officer-sample-data"),
]
