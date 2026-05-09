from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('logout/', views.user_logout, name='logout'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('convidar/', views.convidar, name='convidar'),
    path('aceitar/<str:token>/', views.aceitar_convite, name='aceitar_convite'),
    path('lancar/', views.lancar, name='lancar'),
    path('aprovar/<int:pk>/', views.aprovar_rejeitar, {'acao': 'aprovar'}, name='aprovar'),
    path('rejeitar/<int:pk>/', views.aprovar_rejeitar, {'acao': 'rejeitar'}, name='rejeitar'),
    path('relatorios/', views.relatorios, name='relatorios'),
    path('exportar/', views.exportar_pdf, name='exportar'),
]