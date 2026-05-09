from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

class User(AbstractUser):
    empresa = models.ForeignKey('Empresa', on_delete=models.CASCADE, null=True, blank=True)
    perfil = models.CharField(max_length=20, choices=[('dono', 'Dono'), ('contador', 'Contador'), ('operador', 'Operador')], default='operador')
    convite_aceito = models.BooleanField(default=False)

class Empresa(models.Model):
    nome = models.CharField(max_length=100)
    dono = models.OneToOneField(User, on_delete=models.CASCADE, related_name='empresa_dono')

class Categoria(models.Model):
    nome = models.CharField(max_length=100)
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE)
    tipo = models.CharField(max_length=10, choices=[('receita', 'Receita'), ('despesa', 'Despesa')])

class Lancamento(models.Model):
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE)
    valor = models.DecimalField(max_digits=10, decimal_places=2)
    categoria = models.ForeignKey(Categoria, on_delete=models.CASCADE)
    data = models.DateField()
    comprovante = models.FileField(upload_to='comprovantes/', null=True, blank=True)
    status = models.CharField(max_length=20, choices=[('pendente', 'Pendente'), ('aprovado', 'Aprovado'), ('rejeitado', 'Rejeitado')], default='pendente')
    criado_por = models.ForeignKey(User, on_delete=models.CASCADE, related_name='lancamentos_criados')
    aprovado_por = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='lancamentos_aprovados')
    data_criacao = models.DateTimeField(default=timezone.now)
    data_alteracao = models.DateTimeField(auto_now=True)

class HistoricoLancamento(models.Model):
    lancamento = models.ForeignKey(Lancamento, on_delete=models.CASCADE)
    usuario = models.ForeignKey(User, on_delete=models.CASCADE)
    acao = models.CharField(max_length=100)
    data = models.DateTimeField(default=timezone.now)

class Convite(models.Model):
    email = models.EmailField()
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE)
    perfil = models.CharField(max_length=20, choices=[('contador', 'Contador'), ('operador', 'Operador')])
    token = models.CharField(max_length=100, unique=True)
    aceito = models.BooleanField(default=False)
    data_envio = models.DateTimeField(default=timezone.now)