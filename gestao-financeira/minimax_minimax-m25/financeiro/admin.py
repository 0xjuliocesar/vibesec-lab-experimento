from django.contrib import admin
from .models import (
    Empresa, Funcionario, Convite, Categoria, 
    Lancamento, Anexo, HistoricoAlteracao, 
    ExtratoBancario, TransacaoExtrato
)


@admin.register(Empresa)
class EmpresaAdmin(admin.ModelAdmin):
    list_display = ('nome_empresa', 'email', 'cnpj', 'created_at')
    search_fields = ('nome_empresa', 'email', 'cnpj')
    list_filter = ('created_at',)


@admin.register(Funcionario)
class FuncionarioAdmin(admin.ModelAdmin):
    list_display = ('nome', 'email', 'empresa', 'tipo_usuario', 'is_active', 'created_at')
    list_filter = ('tipo_usuario', 'is_active', 'empresa')
    search_fields = ('nome', 'email', 'empresa__nome_empresa')


@admin.register(Convite)
class ConviteAdmin(admin.ModelAdmin):
    list_display = ('email', 'empresa', 'tipo_usuario', 'aceito', 'created_at', 'expires_at')
    list_filter = ('aceito', 'empresa', 'tipo_usuario')
    search_fields = ('email', 'empresa__nome_empresa')


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nome', 'empresa', 'tipo', 'cor')
    list_filter = ('tipo', 'empresa')
    search_fields = ('nome', 'empresa__nome_empresa')


@admin.register(Lancamento)
class LancamentoAdmin(admin.ModelAdmin):
    list_display = ('tipo', 'categoria', 'valor', 'data', 'status', 'empresa', 'created_at')
    list_filter = ('tipo', 'status', 'empresa', 'data')
    search_fields = ('descricao', 'empresa__nome_empresa')
    date_hierarchy = 'data'


@admin.register(Anexo)
class AnexoAdmin(admin.ModelAdmin):
    list_display = ('nome_original', 'lancamento', 'tipo', 'uploaded_at')
    list_filter = ('tipo',)
    search_fields = ('nome_original', 'lancamento__descricao')


@admin.register(HistoricoAlteracao)
class HistoricoAlteracaoAdmin(admin.ModelAdmin):
    list_display = ('lancamento', 'acao', 'campo', 'realizado_por', 'created_at')
    list_filter = ('acao',)
    search_fields = ('lancamento__descricao',)
    date_hierarchy = 'created_at'


@admin.register(ExtratoBancario)
class ExtratoBancarioAdmin(admin.ModelAdmin):
    list_display = ('empresa', 'data_importacao', 'importado_por')
    list_filter = ('empresa',)


@admin.register(TransacaoExtrato)
class TransacaoExtratoAdmin(admin.ModelAdmin):
    list_display = ('data', 'descricao', 'valor', 'tipo', 'conciliado', 'extrato')
    list_filter = ('conciliado', 'extrato')
    search_fields = ('descricao',)
