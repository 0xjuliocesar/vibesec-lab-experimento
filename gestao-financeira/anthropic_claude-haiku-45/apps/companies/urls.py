from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet, BankAccountViewSet, BankStatementViewSet

router = DefaultRouter()
router.register(r'companies', CompanyViewSet, basename='company')
router.register(r'bank-accounts', BankAccountViewSet, basename='bank-account')
router.register(r'bank-statements', BankStatementViewSet, basename='bank-statement')

urlpatterns = [
    path('', include(router.urls)),
]