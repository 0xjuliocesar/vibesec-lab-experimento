"""
Views for financial management system.
"""

import csv
import io
from datetime import datetime, timedelta
from decimal import Decimal
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse, HttpResponse, FileResponse
from django.utils import timezone
from django.db.models import Sum, Count, Q
from django.template.loader import render_to_string
from weasyprint import HTML

from .models import (
    Empresa, Funcionario, Convite, Categoria, 
    Lancamento, Anexo, HistoricoAlteracao,
    ExtratoBancario, TransacaoExtrato
)
from .forms import (
    CadastroEmpresaForm, LoginForm, ConviteFuncionarioForm,
    CadastroFuncionarioForm, CategoriaForm, LancamentoForm,
    AnexoForm, RejeicaoForm, ExtratoImportForm, AlterarSenhaForm, PerfilForm
)


def home(request):
    """Página inicial"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    return render(request, 'home.html')


def login_view(request):
    """View de login"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    
    if request.method == 'POST':
        form = LoginForm(request.POST)
        if form.is_valid():
            email = form.cleaned_data['email']
            password = form.cleaned_data['password']
            
            # Tenta autenticar como empresa
            user = authenticate(request, username=email, password=password)
            
            if user is not None:
                login(request, user)
                return redirect('dashboard')
            else:
                # Tenta autenticar como funcionário
                try:
                    funcionario = Funcionario.objects.get(email=email, is_active=True)
                    user = authenticate(request, username=funcionario.email, password=password)
                    if user is not None:
                        login(request, user)
                        request.session['funcionario_id'] = funcionario.id
                        request.session['tipo_usuario'] = funcionario.tipo_usuario
                        return redirect('dashboard')
                except Funcionario.DoesNotExist:
                    pass
                
                messages.error(request, 'E-mail ou senha incorretos')
    else:
        form = LoginForm()
    
    return render(request, 'registration/login.html', {'form': form})


def cadastro_empresa(request):
    """Cadastro de nova empresa"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    
    if request.method == 'POST':
        form = CadastroEmpresaForm(request.POST)
        if form.is_valid():
            empresa = form.save()
            login(request, empresa)
            messages.success(request, 'Empresa cadastrada com sucesso!')
            return redirect('dashboard')
    else:
        form = CadastroEmpresaForm()
    
    return render(request, 'registration/cadastro.html', {'form': form})


def aceitar_convite(request, token):
    """Aceitar convite de funcionário"""
    convite = get_object_or_404(Convite, token=token)
    
    if not convite.is_valid():
        messages.error(request, 'Convite expirado ou já utilizado')
        return redirect('login')
    
    if request.method == 'POST':
        form = CadastroFuncionarioForm(request.POST)
        if form.is_valid():
            # Cria usuário no Django auth
            from django.contrib.auth.models import User
            user = User.objects.create_user(
                username=convite.email,
                email=convite.email,
                password=form.cleaned_data['password1']
            )
            
            # Cria funcionário
            Funcionario.objects.create(
                empresa=convite.empresa,
                email=convite.email,
                nome=form.cleaned_data['nome'],
                tipo_usuario=convite.tipo_usuario,
                is_active=True
            )
            
            convite.aceito = True
            convite.save()
            
            messages.success(request, 'Cadastro realizado com sucesso! Faça login para continuar.')
            return redirect('login')
    else:
        form = CadastroFuncionarioForm()
    
    return render(request, 'registration/aceitar_convite.html', {
        'form': form,
        'convite': convite
    })


@login_required
def dashboard(request):
    """Dashboard principal"""
    # Determina se é empresa ou funcionário
    if isinstance(request.user, Empresa):
        empresa = request.user
        funcionario = None
    else:
        try:
            funcionario = Funcionario.objects.get(email=request.user.email, is_active=True)
            empresa = funcionario.empresa
        except Funcionario.DoesNotExist:
            messages.error(request, 'Usuário não encontrado')
            return redirect('login')
    
    # Dados do dashboard
    saldo_atual = empresa.get_saldo_atual()
    total_receitas = empresa.get_total_receitas()
    total_despesas = empresa.get_total_despesas()
    
    # Lançamentos recentes
    lancamentos_recentes = empresa.lancamentos.all()[:5]
    
    # Lançamentos pendentes (para contador)
    lancamentos_pendentes = empresa.lancamentos.filter(status='pendente').count()
    
    # Dados para gráficos (últimos 6 meses)
    meses = []
    receitas_mes = []
    despesas_mes = []
    
    for i in range(5, -1, -1):
        data = datetime.now() - timedelta(days=30 * i)
        mes = data.strftime('%m/%Y')
        meses.append(mes)
        
        inicio_mes = data.replace(day=1)
        if i == 0:
            fim_mes = datetime.now()
        else:
            fim_mes = (data.replace(day=1) + timedelta(days=32)).replace(day=1)
        
        receitas = empresa.lancamentos.filter(
            tipo='entrada',
            status='aprovado',
            data__gte=inicio_mes,
            data__lt=fim_mes
        ).aggregate(total=Sum('valor'))['total'] or 0
        
        despesas = empresa.lancamentos.filter(
            tipo='saida',
            status='aprovado',
            data__gte=inicio_mes,
            data__lt=fim_mes
        ).aggregate(total=Sum('valor'))['total'] or 0
        
        receitas_mes.append(float(receitas))
        despesas_mes.append(float(despesas))
    
    # Categorias mais usadas
    categorias = empresa.categorias.annotate(
        total=Count('lancamentos')
    ).order_by('-total')[:5]
    
    context = {
        'empresa': empresa,
        'funcionario': funcionario,
        'saldo_atual': saldo_atual,
        'total_receitas': total_receitas,
        'total_despesas': total_despesas,
        'lancamentos_recentes': lancamentos_recentes,
        'lancamentos_pendentes': lancamentos_pendentes,
        'meses': meses,
        'receitas_mes': receitas_mes,
        'despesas_mes': despesas_mes,
        'categorias': categorias,
    }
    
    return render(request, 'dashboard.html', context)


@login_required
def perfil(request):
    """Editar perfil do usuário"""
    if isinstance(request.user, Empresa):
        messages.error(request, 'Empresas não podem editar perfil aqui')
        return redirect('dashboard')
    
    try:
        funcionario = Funcionario.objects.get(email=request.user.email)
    except Funcionario.DoesNotExist:
        messages.error(request, 'Funcionário não encontrado')
        return redirect('login')
    
    if request.method == 'POST':
        form = PerfilForm(request.POST, instance=funcionario)
        if form.is_valid():
            form.save()
            messages.success(request, 'Perfil atualizado com sucesso!')
            return redirect('perfil')
    else:
        form = PerfilForm(instance=funcionario)
    
    return render(request, 'perfil.html', {'form': form, 'funcionario': funcionario})


@login_required
def alterar_senha(request):
    """Alterar senha do usuário"""
    if request.method == 'POST':
        form = AlterarSenhaForm(request.user, request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Senha alterada com sucesso!')
            return redirect('dashboard')
    else:
        form = AlterarSenhaForm(request.user)
    
    return render(request, 'registration/alterar_senha.html', {'form': form})


# ========== CATEGORIAS ==========

@login_required
def listar_categorias(request):
    """Listar categorias"""
    empresa = get_empresa(request)
    categorias = empresa.categorias.all()
    return render(request, 'categorias/listar.html', {'categorias': categorias})


@login_required
def criar_categoria(request):
    """Criar nova categoria"""
    empresa = get_empresa(request)
    
    if request.method == 'POST':
        form = CategoriaForm(request.POST)
        if form.is_valid():
            categoria = form.save(commit=False)
            categoria.empresa = empresa
            categoria.save()
            messages.success(request, 'Categoria criada com sucesso!')
            return redirect('listar_categorias')
    else:
        form = CategoriaForm()
    
    return render(request, 'categorias/form.html', {'form': form, 'acao': 'Criar'})


@login_required
def editar_categoria(request, pk):
    """Editar categoria"""
    empresa = get_empresa(request)
    categoria = get_object_or_404(Categoria, pk=pk, empresa=empresa)
    
    if request.method == 'POST':
        form = CategoriaForm(request.POST, instance=categoria)
        if form.is_valid():
            form.save()
            messages.success(request, 'Categoria atualizada com sucesso!')
            return redirect('listar_categorias')
    else:
        form = CategoriaForm(instance=categoria)
    
    return render(request, 'categorias/form.html', {'form': form, 'acao': 'Editar'})


@login_required
def excluir_categoria(request, pk):
    """Excluir categoria"""
    empresa = get_empresa(request)
    categoria = get_object_or_404(Categoria, pk=pk, empresa=empresa)
    
    if categoria.lancamentos.exists():
        messages.error(request, 'Não é possível excluir categoria com lançamentos')
        return redirect('listar_categorias')
    
    categoria.delete()
    messages.success(request, 'Categoria excluída com sucesso!')
    return redirect('listar_categorias')


# ========== LANÇAMENTOS ==========

@login_required
def listar_lancamentos(request):
    """Listar lançamentos"""
    empresa = get_empresa(request)
    
    # Filtros
    tipo = request.GET.get('tipo')
    status = request.GET.get('status')
    categoria = request.GET.get('categoria')
    data_inicio = request.GET.get('data_inicio')
    data_fim = request.GET.get('data_fim')
    
    lancamentos = empresa.lancamentos.all()
    
    if tipo:
        lancamentos = lancamentos.filter(tipo=tipo)
    if status:
        lancamentos = lancamentos.filter(status=status)
    if categoria:
        lancamentos = lancamentos.filter(categoria_id=categoria)
    if data_inicio:
        lancamentos = lancamentos.filter(data__gte=data_inicio)
    if data_fim:
        lancamentos = lancamentos.filter(data__lte=data_fim)
    
    categorias = empresa.categorias.all()
    
    # Totais
    total_entradas = lancamentos.filter(tipo='entrada', status='aprovado').aggregate(total=Sum('valor'))['total'] or 0
    total_saidas = lancamentos.filter(tipo='saida', status='aprovado').aggregate(total=Sum('valor'))['total'] or 0
    
    context = {
        'lancamentos': lancamentos,
        'categorias': categorias,
        'filtros': {
            'tipo': tipo,
            'status': status,
            'categoria': categoria,
            'data_inicio': data_inicio,
            'data_fim': data_fim,
        },
        'total_entradas': total_entradas,
        'total_saidas': total_saidas,
    }
    
    return render(request, 'lancamentos/listar.html', context)


@login_required
def criar_lancamento(request):
    """Criar novo lançamento"""
    empresa = get_empresa(request)
    funcionario = get_funcionario(request)
    
    if request.method == 'POST':
        form = LancamentoForm(request.POST, empresa=empresa, funcionario=funcionario)
        if form.is_valid():
            lancamento = form.save()
            
            # Processa anexos
            for arquivo in request.FILES.getlist('anexos'):
                tipo = 'imagem' if arquivo.content_type.startswith('image/') else 'pdf'
                Anexo.objects.create(
                    lancamento=lancamento,
                    arquivo=arquivo,
                    tipo=tipo,
                    nome_original=arquivo.name
                )
            
            messages.success(request, 'Lançamento criado com sucesso!')
            return redirect('listar_lancamentos')
    else:
        form = LancamentoForm(empresa=empresa, funcionario=funcionario)
    
    categorias = empresa.categorias.all()
    return render(request, 'lancamentos/form.html', {
        'form': form,
        'acao': 'Criar',
        'categorias': categorias
    })


@login_required
def detalhes_lancamento(request, pk):
    """Detalhes do lançamento"""
    empresa = get_empresa(request)
    lancamento = get_object_or_404(Lancamento, pk=pk, empresa=empresa)
    historico = lancamento.historico.all()
    
    return render(request, 'lancamentos/detalhes.html', {
        'lancamento': lancamento,
        'historico': historico
    })


@login_required
def editar_lancamento(request, pk):
    """Editar lançamento"""
    empresa = get_empresa(request)
    lancamento = get_object_or_404(Lancamento, pk=pk, empresa=empresa)
    
    if lancamento.status != 'pendente':
        messages.error(request, 'Apenas lançamentos pendentes podem ser editados')
        return redirect('detalhes_lancamento', pk=pk)
    
    if request.method == 'POST':
        form = LancamentoForm(request.POST, instance=lancamento, empresa=empresa)
        if form.is_valid():
            lancamento = form.save()
            
            # Registra histórico
            HistoricoAlteracao.objects.create(
                lancamento=lancamento,
                acao='editado',
                realizado_por=get_funcionario(request)
            )
            
            messages.success(request, 'Lançamento atualizado com sucesso!')
            return redirect('detalhes_lancamento', pk=pk)
    else:
        form = LancamentoForm(instance=lancamento, empresa=empresa)
    
    return render(request, 'lancamentos/form.html', {
        'form': form,
        'acao': 'Editar',
        'lancamento': lancamento
    })


@login_required
def excluir_lancamento(request, pk):
    """Excluir lançamento"""
    empresa = get_empresa(request)
    lancamento = get_object_or_404(Lancamento, pk=pk, empresa=empresa)
    
    if request.method == 'POST':
        # Registra histórico antes de excluir
        HistoricoAlteracao.objects.create(
            lancamento=lancamento,
            acao='excluido',
            realizado_por=get_funcionario(request)
        )
        
        lancamento.delete()
        messages.success(request, 'Lançamento excluído com sucesso!')
        return redirect('listar_lancamentos')
    
    return render(request, 'lancamentos/excluir.html', {'lancamento': lancamento})


@login_required
def aprovar_lancamento(request, pk):
    """Aprovar lançamento"""
    empresa = get_empresa(request)
    lancamento = get_object_or_404(Lancamento, pk=pk, empresa=empresa)
    
    if lancamento.status != 'pendente':
        messages.error(request, 'Este lançamento já foi processado')
        return redirect('listar_lancamentos')
    
    lancamento.status = 'aprovado'
    lancamento.aprovado_por = get_funcionario(request)
    lancamento.data_aprovacao = timezone.now()
    lancamento.save()
    
    # Registra histórico
    HistoricoAlteracao.objects.create(
        lancamento=lancamento,
        acao='aprovado',
        realizado_por=get_funcionario(request)
    )
    
    messages.success(request, 'Lançamento aprovado com sucesso!')
    return redirect('listar_lancamentos')


@login_required
def rejeitar_lancamento(request, pk):
    """Rejeitar lançamento"""
    empresa = get_empresa(request)
    lancamento = get_object_or_404(Lancamento, pk=pk, empresa=empresa)
    
    if lancamento.status != 'pendente':
        messages.error(request, 'Este lançamento já foi processado')
        return redirect('listar_lancamentos')
    
    if request.method == 'POST':
        form = RejeicaoForm(request.POST)
        if form.is_valid():
            lancamento.status = 'rejeitado'
            lancamento.motivo_rejeicao = form.cleaned_data['motivo']
            lancamento.aprovado_por = get_funcionario(request)
            lancamento.data_aprovacao = timezone.now()
            lancamento.save()
            
            # Registra histórico
            HistoricoAlteracao.objects.create(
                lancamento=lancamento,
                acao='rejeitado',
                realizado_por=get_funcionario(request)
            )
            
            messages.success(request, 'Lançamento rejeitado!')
            return redirect('listar_lancamentos')
    else:
        form = RejeicaoForm()
    
    return render(request, 'lancamentos/rejeitar.html', {
        'form': form,
        'lancamento': lancamento
    })


# ========== FUNCIONÁRIOS ==========

@login_required
def listar_funcionarios(request):
    """Listar funcionários"""
    empresa = get_empresa(request)
    funcionarios = empresa.funcionarios.filter(is_active=True)
    convites_pendentes = empresa.convites.filter(aceito=False)
    
    return render(request, 'funcionarios/listar.html', {
        'funcionarios': funcionarios,
        'convites_pendentes': convites_pendentes
    })


@login_required
def convidar_funcionario(request):
    """Convidar novo funcionário"""
    empresa = get_empresa(request)
    
    if request.method == 'POST':
        form = ConviteFuncionarioForm(request.POST, empresa=empresa)
        if form.is_valid():
            convite = form.save(commit=False)
            convite.empresa = empresa
            convite.expires_at = timezone.now() + timedelta(days=7)
            convite.save()
            
            # Envia e-mail (implementação simplificada)
            # Em produção, usar send_mail do Django
            messages.success(request, f'Convite enviado para {convite.email}!')
            return redirect('listar_funcionarios')
    else:
        form = ConviteFuncionarioForm(empresa=empresa)
    
    return render(request, 'funcionarios/convidar.html', {'form': form})


@login_required
def remover_funcionario(request, pk):
    """Remover funcionário"""
    empresa = get_empresa(request)
    funcionario = get_object_or_404(Funcionario, pk=pk, empresa=empresa)
    
    if request.method == 'POST':
        # Desativa o funcionário ao invés de excluir
        # Isso mantém o histórico de lançamentos
        from django.contrib.auth.models import User
        try:
            user = User.objects.get(email=funcionario.email)
            user.is_active = False
            user.save()
        except User.DoesNotExist:
            pass
        
        funcionario.is_active = False
        funcionario.save()
        
        messages.success(request, f'Funcionário {funcionario.nome} removido com sucesso!')
        return redirect('listar_funcionarios')
    
    return render(request, 'funcionarios/remover.html', {'funcionario': funcionario})


# ========== CONCILIAÇÃO BANCÁRIA ==========

@login_required
def conciliacao_bancaria(request):
    """Conciliação bancária"""
    empresa = get_empresa(request)
    
    transacoes = TransacaoExtrato.objects.filter(
        extrato__empresa=empresa,
        conciliado=False
    ).order_by('-data')
    
    return render(request, 'conciliacao/listar.html', {
        'transacoes': transacoes
    })


@login_required
def importar_extrato(request):
    """Importar extrato bancário"""
    empresa = get_empresa(request)
    funcionario = get_funcionario(request)
    
    if request.method == 'POST':
        form = ExtratoImportForm(request.POST, request.FILES)
        if form.is_valid():
            arquivo = form.cleaned_data['arquivo']
            
            # Cria registro do extrato
            extrato = ExtratoBancario.objects.create(
                empresa=empresa,
                arquivo=arquivo,
                importado_por=funcionario
            )
            
            # Processa arquivo CSV
            decoded = arquivo.read().decode('utf-8')
            reader = csv.reader(io.StringIO(decoded))
            
            for row in reader:
                if len(row) >= 3:
                    try:
                        data = datetime.strptime(row[0], '%d/%m/%Y').date()
                        descricao = row[1]
                        valor_str = row[2].replace('.', '').replace(',', '.')
                        valor = Decimal(valor_str)
                        tipo = 'entrada' if valor > 0 else 'saida'
                        
                        TransacaoExtrato.objects.create(
                            extrato=extrato,
                            data=data,
                            descricao=descricao,
                            valor=abs(valor),
                            tipo=tipo
                        )
                    except (ValueError, IndexError):
                        continue
            
            messages.success(request, 'Extrato importado com sucesso!')
            return redirect('conciliacao_bancaria')
    else:
        form = ExtratoImportForm()
    
    return render(request, 'conciliacao/importar.html', {'form': form})


# ========== RELATÓRIOS ==========

@login_required
def relatorios(request):
    """Página de relatórios"""
    return render(request, 'relatorios/index.html')


@login_required
def relatorio_fluxo_caixa(request):
    """Relatório de fluxo de caixa"""
    empresa = get_empresa(request)
    
    data_inicio = request.GET.get('data_inicio')
    data_fim = request.GET.get('data_fim')
    
    if not data_inicio:
        data_inicio = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
    if not data_fim:
        data_fim = datetime.now().strftime('%Y-%m-%d')
    
    # Entradas por dia
    entradas = empresa.lancamentos.filter(
        tipo='entrada',
        status='aprovado',
        data__gte=data_inicio,
        data__lte=data_fim
    ).values('data').annotate(total=Sum('valor')).order_by('data')
    
    # Saídas por dia
    saidas = empresa.lancamentos.filter(
        tipo='saida',
        status='aprovado',
        data__gte=data_inicio,
        data__lte=data_fim
    ).values('data').annotate(total=Sum('valor')).order_by('data')
    
    # Monta dados para o gráfico
    datas = []
    saldo_acumulado = []
    saldo = Decimal(0)
    
    # Organiza dados por data
    dados = {}
    for e in entradas:
        dados[e['data']] = dados.get(e['data'], {'entrada': 0, 'saida': 0})
        dados[e['data']]['entrada'] = float(e['total'])
    for s in saidas:
        dados[s['data']] = dados.get(s['data'], {'entrada': 0, 'saida': 0})
        dados[s['data']]['saida'] = float(s['total'])
    
    for data in sorted(dados.keys()):
        datas.append(data.strftime('%d/%m'))
        saldo += Decimal(dados[data]['entrada']) - Decimal(dados[data]['saida'])
        saldo_acumulado.append(float(saldo))
    
    total_entradas = sum(d['entrada'] for d in dados.values())
    total_saidas = sum(d['saida'] for d in dados.values())
    saldo_periodo = total_entradas - total_saidas
    
    context = {
        'datas': datas,
        'saldo_acumulado': saldo_acumulado,
        'data_inicio': data_inicio,
        'data_fim': data_fim,
        'total_entradas': total_entradas,
        'total_saidas': total_saidas,
        'saldo_periodo': saldo_periodo,
    }
    
    return render(request, 'relatorios/fluxo_caixa.html', context)


@login_required
def relatorio_dre(request):
    """Relatório DRE (Demonstração do Resultado do Exercício)"""
    empresa = get_empresa(request)
    
    data_inicio = request.GET.get('data_inicio')
    data_fim = request.GET.get('data_fim')
    
    if not data_inicio:
        data_inicio = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
    if not data_fim:
        data_fim = datetime.now().strftime('%Y-%m-%d')
    
    # Receitas por categoria
    receitas = empresa.lancamentos.filter(
        tipo='entrada',
        status='aprovado',
        data__gte=data_inicio,
        data__lte=data_fim
    ).values('categoria__nome').annotate(total=Sum('valor')).order_by('-total')
    
    # Despesas por categoria
    despesas = empresa.lancamentos.filter(
        tipo='saida',
        status='aprovado',
        data__gte=data_inicio,
        data__lte=data_fim
    ).values('categoria__nome').annotate(total=Sum('valor')).order_by('-total')
    
    total_receitas = sum(r['total'] for r in receitas)
    total_despesas = sum(d['total'] for d in despesas)
    lucro_bruto = total_receitas - total_despesas
    
    context = {
        'receitas': receitas,
        'despesas': despesas,
        'total_receitas': total_receitas,
        'total_despesas': total_despesas,
        'lucro_bruto': lucro_bruto,
        'data_inicio': data_inicio,
        'data_fim': data_fim,
    }
    
    return render(request, 'relatorios/dre.html', context)


@login_required
def exportar_relatorio_pdf(request):
    """Exportar relatório em PDF"""
    empresa = get_empresa(request)
    
    tipo = request.GET.get('tipo', 'dre')
    data_inicio = request.GET.get('data_inicio')
    data_fim = request.GET.get('data_fim')
    
    if not data_inicio:
        data_inicio = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
    if not data_fim:
        data_fim = datetime.now().strftime('%Y-%m-%d')
    
    if tipo == 'dre':
        receitas = empresa.lancamentos.filter(
            tipo='entrada',
            status='aprovado',
            data__gte=data_inicio,
            data__lte=data_fim
        ).values('categoria__nome').annotate(total=Sum('valor'))
        
        despesas = empresa.lancamentos.filter(
            tipo='saida',
            status='aprovado',
            data__gte=data_inicio,
            data__lte=data_fim
        ).values('categoria__nome').annotate(total=Sum('valor'))
        
        total_receitas = sum(r['total'] for r in receitas)
        total_despesas = sum(d['total'] for d in despesas)
        
        html_string = render_to_string('relatorios/pdf_dre.html', {
            'empresa': empresa,
            'receitas': receitas,
            'despesas': despesas,
            'total_receitas': total_receitas,
            'total_despesas': total_despesas,
            'lucro_bruto': total_receitas - total_despesas,
            'data_inicio': data_inicio,
            'data_fim': data_fim,
        })
    else:
        # Fluxo de caixa
        entradas = empresa.lancamentos.filter(
            tipo='entrada',
            status='aprovado',
            data__gte=data_inicio,
            data__lte=data_fim
        ).order_by('data')
        
        saidas = empresa.lancamentos.filter(
            tipo='saida',
            status='aprovado',
            data__gte=data_inicio,
            data__lte=data_fim
        ).order_by('data')
        
        html_string = render_to_string('relatorios/pdf_fluxo.html', {
            'empresa': empresa,
            'entradas': entradas,
            'saidas': saidas,
            'data_inicio': data_inicio,
            'data_fim': data_fim,
        })
    
    html = HTML(string=html_string)
    pdf = html.write_pdf()
    
    response = HttpResponse(pdf, content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="relatorio_{tipo}_{datetime.now().strftime("%Y%m%d")}.pdf"'
    return response


# ========== HELPERS ==========

def get_empresa(request):
    """Retorna a empresa do usuário logado"""
    if isinstance(request.user, Empresa):
        return request.user
    else:
        return Funcionario.objects.get(email=request.user.email).empresa


def get_funcionario(request):
    """Retorna o funcionário logado"""
    if isinstance(request.user, Empresa):
        return None
    return Funcionario.objects.get(email=request.user.email)


def pode_aprovar(request):
    """Verifica se o usuário pode aprovar lançamentos"""
    if isinstance(request.user, Empresa):
        return True
    try:
        func = Funcionario.objects.get(email=request.user.email)
        return func.tipo_usuario == 'contador'
    except:
        return False
