from django.urls import path
from .views import DashboardSummaryView, CashFlowReportView, DREReportView

urlpatterns = [
    path('dashboard-summary/', DashboardSummaryView.as_view(), name='dashboard-summary'),
    path('cash-flow/', CashFlowReportView.as_view(), name='cash-flow-report'),
    path('dre/', DREReportView.as_view(), name='dre-report'),
]
