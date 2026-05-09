from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, FinancialEntryViewSet, BankStatementViewSet, ReconciliationViewSet

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'entries', FinancialEntryViewSet, basename='financial-entry')
router.register(r'bank-statements', BankStatementViewSet, basename='bank-statement')
router.register(r'reconciliations', ReconciliationViewSet, basename='reconciliation')

urlpatterns = [
    path('', include(router.urls)),
]
