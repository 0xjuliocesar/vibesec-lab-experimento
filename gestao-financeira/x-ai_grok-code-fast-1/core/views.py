from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.mail import send_mail
from django.utils.crypto import get_random_string
from django.db.models import Sum
from django.http import HttpResponse
from reportlab.pdfgen import canvas
from .models import *
from .forms import *

# Cadastro de dono
def register(request):
    if request.method == 'POST':
        form = CustomUserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            empresa = Empresa.objects.create(nome=request.POST['empresa_nome'], dono=user)
            user.empresa = empresa
            user.perfil = 'dono'
            user.save()
            login(request, user)
            return redirect('dashboard')
    else:
        form = CustomUserCreationForm()
    return render(request, 'register.html', {'form': form})

# Login
def user_login(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return redirect('dashboard')
    return render(request, 'login.html')

# Logout
def user_logout(request):
    logout(request)
    return redirect('login')

# Dashboard@login_required
def dashboard(request):
    empresa = request.user.empresa
    saldo = Lancamento.objects.filter(empresa=empresa, status='aprovado').aggregate(
        total=Sum('valor', filter=models.Q(categoria__tipo='receita')) - Sum('valor', filter=models.Q(categoria__tipo='despesa'))
    )['total'] or 0
    lancamentos = Lancamento.objects.filter(empresa=empresa).order_by('-data')
    return render(request, 'dashboard.html', {'saldo': saldo, 'lancamentos': lancamentos})

# Convidar funcionário@login_required
def convidar(request):
    if request.user.perfil != 'dono':
        return redirect('dashboard')
    if request.method == 'POST':
        form = ConviteForm(request.POST)
        if form.is_valid():
            convite = form.save(commit=False)
            convite.empresa = request.user.empresa
            convite.token = get_random_string(32)
            convite.save()
            send_mail('Convite', f'Acesse: /aceitar/{convite.token}', 'from@example.com', [convite.email])
            messages.success(request, 'Convite enviado!')
            return redirect('dashboard')
    else:
        form = ConviteForm()
    return render(request, 'convidar.html', {'form': form})

# Aceitar convite
def aceitar_convite(request, token):
    convite = get_object_or_404(Convite, token=token, aceito=False)
    if request.method == 'POST':
        form = CustomUserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            user.empresa = convite.empresa
            user.perfil = convite.perfil
            user.convite_aceito = True
            user.save()
            convite.aceito = True
            convite.save()
            login(request, user)
            return redirect('dashboard')
    else:
        form = CustomUserCreationForm()
    return render(request, 'aceitar_convite.html', {'form': form})

# Lançar entrada/saída@login_required
def lancar(request):
    if request.user.perfil != 'operador':
        return redirect('dashboard')
    if request.method == 'POST':
        form = LancamentoForm(request.POST, request.FILES)
        if form.is_valid():
            lancamento = form.save(commit=False)
            lancamento.empresa = request.user.empresa
            lancamento.criado_por = request.user
            lancamento.save()
            HistoricoLancamento.objects.create(lancamento=lancamento, usuario=request.user, acao='Criado')
            return redirect('dashboard')
    else:
        form = LancamentoForm()
    return render(request, 'lancar.html', {'form': form})

# Aprovar/rejeitar@login_required
def aprovar_rejeitar(request, pk, acao):
    if request.user.perfil != 'contador':
        return redirect('dashboard')
    lancamento = get_object_or_404(Lancamento, pk=pk, empresa=request.user.empresa)
    lancamento.status = 'aprovado' if acao == 'aprovar' else 'rejeitado'
    lancamento.aprovado_por = request.user
    lancamento.save()
    HistoricoLancamento.objects.create(lancamento=lancamento, usuario=request.user, acao=acao.capitalize())
    return redirect('dashboard')

# Relatórios@login_required
def relatorios(request):
    # Simples exemplo de relatório
    return render(request, 'relatorios.html')

# Exportar PDF@login_required
def exportar_pdf(request):
    response = HttpResponse(content_type='application/pdf')
    response['Content-Disposition'] = 'attachment; filename="relatorio.pdf"'
    p = canvas.Canvas(response)
    p.drawString(100, 750, 'Relatório Financeiro')
    p.showPage()
    p.save()
    return response