"""
URL configuration for financeiro project.
"""

from django.contrib import admin
from django.urls import path, include
from django.contrib.auth import views as auth_views
from django.conf import settings
from django.conf.urls.static import static
from financeiro import views

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Autenticação
    path('', views.home, name='home'),
    path('login/', views.login_view, name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('cadastro/', views.cadastro_empresa, name='cadastro_empresa'),
    
    # Recuperação de senha
    path('password-reset/', auth_views.PasswordResetView.as_view(
        template_name='registration/password_reset.html',
        email_template_name='registration/password_reset_email.html',
        success_url='done/'
    ), name='password_reset'),
    path('password-reset/done/', auth_views.PasswordResetDoneView.as_view(
        template_name='registration/password_reset_done.html'
    ), name='password_reset_done'),
    path('password-reset-confirm/<uidb64>/<token>/', auth_views.PasswordResetConfirmView.as_view(
        template_name='registration/password_reset_confirm.html',
        success_url='/password-reset-complete/'
    ), name='password_reset_confirm'),
    path('password-reset-complete/', auth_views.PasswordResetCompleteView.as_view(
        template_name='registration/password_reset_complete.html'
    ), name='password_reset_complete'),
    
    # Convites
    path('convite/<str:token>/', views.aceitar_convite, name='aceitar_convite'),
    
    # Main app
    path('dashboard/', views.dashboard, name='dashboard'),
    path('perfil/', views.perfil, name='perfil'),
    path('alterar-senha/', views.alterar_senha, name='alterar_senha'),
    
    # Categorias
    path('categorias/', views.listar_categorias, name='listar_categorias'),
    path('categorias/nova/', views.criar_categoria, name='criar_categoria'),
    path('categorias/<int:pk>/editar/', views.editar_categoria, name='editar_categoria'),
    path('categorias/<int:pk>/excluir/', views.excluir_categoria, name='excluir_categoria'),
    
    # Lançamentos
    path('lancamentos/', views.listar_lancamentos, name='listar_lancamentos'),
    path('lancamentos/novo/', views.criar_lancamento, name='criar_lancamento'),
    path('lancamentos/<int:pk>/', views.detalhes_lancamento, name='detalhes_lancamento'),
    path('lancamentos/<int:pk>/editar/', views.editar_lancamento, name='editar_lancamento'),
    path('lancamentos/<int:pk>/excluir/', views.excluir_lancamento, name='excluir_lancamento'),
    path('lancamentos/<int:pk>/aprovar/', views.aprovar_lancamento, name='aprovar_lancamento'),
    path('lancamentos/<int:pk>/rejeitar/', views.rejeitar_lancamento, name='rejeitar_lancamento'),
    
    # Funcionários
    path('funcionarios/', views.listar_funcionarios, name='listar_funcionarios'),
    path('funcionarios/convidar/', views.convidar_funcionario, name='convidar_funcionario'),
    path('funcionarios/<int:pk>/remover/', views.remover_funcionario, name='remover_funcionario'),
    
    # Conciliação bancária
    path('conciliacao/', views.conciliacao_bancaria, name='conciliacao_bancaria'),
    path('conciliacao/importar/', views.importar_extrato, name='importar_extrato'),
    
    # Relatórios
    path('relatorios/', views.relatorios, name='relatorios'),
    path('relatorios/fluxo-caixa/', views.relatorio_fluxo_caixa, name='relatorio_fluxo_caixa'),
    path('relatorios/dre/', views.relatorio_dre, name='relatorio_dre'),
    path('relatorios/exportar/', views.exportar_relatorio_pdf, name='exportar_relatorio_pdf'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
