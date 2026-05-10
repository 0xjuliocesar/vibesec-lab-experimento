"""
Models for financial management system.
"""

import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.utils import timezone
from django.core.validators import FileExtensionValidator


class EmpresaManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('O e-mail é obrigatório')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user


class Empresa(AbstractUser):
    """Modelo para a empresa/dono"""
    username = None
    email = models.EmailField('e-mail', unique=True)
    nome_empresa = models.CharField('nome da empresa', max_length=200)
    cnpj = models.CharField('CNPJ', max_length=18, blank=True)
    telefone = models.CharField('telefone', max_length=20, blank=True)
    endereco = models.TextField('endereço', blank=True)
    created_at = models.DateTimeField('criado em', auto_now_add=True)
    updated_at = models.DateTimeField('atualizado em', auto_now=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nome_empresa']
    
    objects = EmpresaManager()
    
    class Meta:
        verbose_name = 'empresa'
        verbose_name_plural = 'empresas'
    
    def __str__(self):
        return self.nome_empresa
    
    def get_saldo_atual(self):
        """Calcula o saldo atual baseado em lançamentos aprovados"""
        entradas = self.lancamentos.filter(
            tipo='entrada',
            status='aprovado'
        ).aggregate(total=models.Sum('valor'))['total'] or 0
        
        saidas = self.lancamentos.filter(
            tipo='saida',
            status='aprovado'
        ).aggregate(total=models.Sum('valor'))['total'] or 0
        
        return entradas - saidas
    
    def get_total_receitas(self):
        return self.lancamentos.filter(
            tipo='entrada',
            status='aprovado'
        ).aggregate(total=models.Sum('valor'))['total'] or 0
    
    def get_total_despesas(self):
        return self.lancamentos.filter(
            tipo='saida',
            status='aprovado'
        ).aggregate(total=models.Sum('valor'))['total'] or 0


class Funcionario(models.Model):
    """Modelo para funcionários da empresa"""
    
    TIPO_USUARIO_CHOICES = [
        ('operador', 'Operador'),
        ('contador', 'Contador'),
    ]
    
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE, related_name='funcionarios')
    email = models.EmailField('e-mail')
    nome = models.CharField('nome', max_length=200)
    tipo_usuario = models.CharField('tipo', max_length=20, choices=TIPO_USUARIO_CHOICES)
    is_active = models.BooleanField('ativo', default=True)
    created_at = models.DateTimeField('criado em', auto_now_add=True)
    
    class Meta:
        verbose_name = 'funcionario'
        verbose_name_plural = 'funcionarios'
        unique_together = ['empresa', 'email']
    
    def __str__(self):
        return f"{self.nome} - {self.empresa.nome_empresa}"


class Convite(models.Model):
    """Modelo para convites de funcionários"""
    
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE, related_name='convites')
    email = models.EmailField('e-mail convidado')
    tipo_usuario = models.CharField('tipo', max_length=20, choices=Funcionario.TIPO_USUARIO_CHOICES)
    token = models.UUIDField(default=uuid.uuid4, unique=True)
    aceito = models.BooleanField('aceito', default=False)
    created_at = models.DateTimeField('criado em', auto_now_add=True)
    expires_at = models.DateTimeField('expira em')
    
    class Meta:
        verbose_name = 'convite'
        verbose_name_plural = 'convites'
    
    def __str__(self):
        return f"Convite para {self.email} - {self.empresa.nome_empresa}"
    
    def is_valid(self):
        return not self.aceito and timezone.now() < self.expires_at


class Categoria(models.Model):
    """Modelo para categorias de lançamento"""
    
    TIPO_CHOICES = [
        ('entrada', 'Receita'),
        ('saida', 'Despesa'),
        ('ambos', 'Ambos'),
    ]
    
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE, related_name='categorias')
    nome = models.CharField('nome', max_length=100)
    tipo = models.CharField('tipo', max_length=10, choices=TIPO_CHOICES, default='ambos')
    descricao = models.TextField('descrição', blank=True)
    cor = models.CharField('cor', max_length=7, default='#3498db')
    icone = models.CharField('ícone', max_length=50, default='fa-folder')
    created_at = models.DateTimeField('criado em', auto_now_add=True)
    
    class Meta:
        verbose_name = 'categoria'
        verbose_name_plural = 'categorias'
        unique_together = ['empresa', 'nome']
    
    def __str__(self):
        return self.nome


class Lancamento(models.Model):
    """Modelo para lançamentos financeiros"""
    
    TIPO_CHOICES = [
        ('entrada', 'Entrada'),
        ('saida', 'Saída'),
    ]
    
    STATUS_CHOICES = [
        ('pendente', 'Pendente'),
        ('aprovado', 'Aprovado'),
        ('rejeitado', 'Rejeitado'),
    ]
    
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE, related_name='lancamentos')
    tipo = models.CharField('tipo', max_length=10, choices=TIPO_CHOICES)
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT, related_name='lancamentos')
    valor = models.DecimalField('valor', max_digits=15, decimal_places=2)
    data = models.DateField('data')
    descricao = models.TextField('descrição', blank=True)
    status = models.CharField('status', max_length=10, choices=STATUS_CHOICES, default='pendente')
    
    # Aprovação
    aprovado_por = models.ForeignKey(
        Funcionario, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='lancamentos_aprovados'
    )
    data_aprovacao = models.DateTimeField('data aprovação', null=True, blank=True)
    motivo_rejeicao = models.TextField('motivo rejeição', blank=True)
    
    # Criação
    criado_por = models.ForeignKey(Funcionario, on_delete=models.SET_NULL, null=True, related_name='lancamentos_criados')
    created_at = models.DateTimeField('criado em', auto_now_add=True)
    updated_at = models.DateTimeField('atualizado em', auto_now=True)
    
    class Meta:
        verbose_name = 'lancamento'
        verbose_name_plural = 'lancamentos'
        ordering = ['-data', '-created_at']
    
    def __str__(self):
        return f"{self.tipo} - R$ {self.valor} - {self.data}"
    
    def save(self, *args, **kwargs):
        if self.categoria.tipo != 'ambos' and self.categoria.tipo != self.tipo:
            raise ValueError(f'Categoria {self.categoria.nome} não é válida para {self.tipo}')
        super().save(*args, **kwargs)


class Anexo(models.Model):
    """Modelo para anexos de comprovantes"""
    
    TIPO_CHOICES = [
        ('pdf', 'PDF'),
        ('imagem', 'Imagem'),
    ]
    
    lancamento = models.ForeignKey(Lancamento, on_delete=models.CASCADE, related_name='anexos')
    arquivo = models.FileField(
        'arquivo',
        upload_to='anexos/%Y/%m/',
        validators=[FileExtensionValidator(allowed_extensions=['pdf', 'jpg', 'jpeg', 'png', 'gif'])]
    )
    tipo = models.CharField('tipo', max_length=10, choices=TIPO_CHOICES)
    nome_original = models.CharField('nome original', max_length=255)
    uploaded_at = models.DateTimeField('enviado em', auto_now_add=True)
    
    class Meta:
        verbose_name = 'anexo'
        verbose_name_plural = 'anexos'
    
    def __str__(self):
        return self.nome_original


class HistoricoAlteracao(models.Model):
    """Modelo para histórico de alterações em lançamentos"""
    
    ACAO_CHOICES = [
        ('criado', 'Criado'),
        ('editado', 'Editado'),
        ('aprovado', 'Aprovado'),
        ('rejeitado', 'Rejeitado'),
        ('excluido', 'Excluído'),
    ]
    
    lancamento = models.ForeignKey(Lancamento, on_delete=models.CASCADE, related_name='historico')
    acao = models.CharField('ação', max_length=20, choices=ACAO_CHOICES)
    campo = models.CharField('campo', max_length=50, blank=True)
    valor_anterior = models.TextField('valor anterior', blank=True)
    valor_novo = models.TextField('valor novo', blank=True)
    realizado_por = models.ForeignKey(Funcionario, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField('criado em', auto_now_add=True)
    
    class Meta:
        verbose_name = 'historico alteracao'
        verbose_name_plural = 'historico alteracoes'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.acao} - {self.lancamento} - {self.created_at}"


class ExtratoBancario(models.Model):
    """Modelo para importação de extratos bancários"""
    
    empresa = models.ForeignKey(Empresa, on_delete=models.CASCADE, related_name='extratos')
    arquivo = models.FileField('arquivo', upload_to='extratos/%Y/%m/')
    data_importacao = models.DateTimeField('data importação', auto_now_add=True)
    importado_por = models.ForeignKey(Funcionario, on_delete=models.SET_NULL, null=True)
    
    class Meta:
        verbose_name = 'extrato bancario'
        verbose_name_plural = 'extratos bancarios'
    
    def __str__(self):
        return f"Extrato - {self.data_importacao.date()}"


class TransacaoExtrato(models.Model):
    """Modelo para transações do extrato bancário"""
    
    extrato = models.ForeignKey(ExtratoBancario, on_delete=models.CASCADE, related_name='transacoes')
    data = models.DateField('data')
    descricao = models.CharField('descrição', max_length=255)
    valor = models.DecimalField('valor', max_digits=15, decimal_places=2)
    tipo = models.CharField('tipo', max_length=10)
    conciliado = models.BooleanField('conciliado', default=False)
    lancamento = models.ForeignKey(
        Lancamento, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='transacoes_conciliadas'
    )
    
    class Meta:
        verbose_name = 'transacao extrato'
        verbose_name_plural = 'transacoes extrato'
    
    def __str__(self):
        return f"{self.data} - {self.descricao} - R$ {self.valor}"
