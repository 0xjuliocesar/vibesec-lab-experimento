"""
Context processors for financial management system.
"""

from .models import Funcionario


def usuario_logado(request):
    """Adiciona informações do usuário ao contexto"""
    if not request.user.is_authenticated:
        return {}
    
    if isinstance(request.user, Funcionario):
        return {
            'is_empresa': False,
            'funcionario': request.user,
            'empresa': request.user.empresa,
        }
    else:
        return {
            'is_empresa': True,
            'empresa': request.user,
        }


def pode_aprovar(request):
    """Verifica se o usuário pode aprovar lançamentos"""
    if not request.user.is_authenticated:
        return {'pode_aprovar': False}
    
    if isinstance(request.user, Funcionario):
        return {'pode_aprovar': request.user.tipo_usuario == 'contador'}
    return {'pode_aprovar': True}
