from django.db import models
from django.utils.translation import gettext_lazy as _
from simple_history.models import HistoricalRecords

class Company(models.Model):
    name = models.CharField(max_length=255)
    cnpj = models.CharField(max_length=18, unique=True)
    owner = models.OneToOneField('users.User', on_delete=models.CASCADE, related_name='owned_company')
    description = models.TextField(blank=True)
    logo = models.ImageField(upload_to='companies/logos/', null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=2, blank=True)
    zip_code = models.CharField(max_length=10, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    history = HistoricalRecords()
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = _('Empresa')
        verbose_name_plural = _('Empresas')
    
    def __str__(self):
        return self.name

class BankAccount(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='bank_accounts')
    bank_name = models.CharField(max_length=100)
    account_number = models.CharField(max_length=20)
    agency_number = models.CharField(max_length=10)
    account_type = models.CharField(
        max_length=20,
        choices=[('checking', 'Conta Corrente'), ('savings', 'Poupança')],
        default='checking'
    )
    initial_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    current_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    history = HistoricalRecords()
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = _('Conta Bancária')
        verbose_name_plural = _('Contas Bancárias')
    
    def __str__(self):
        return f"{self.bank_name} - {self.account_number}"

class BankStatement(models.Model):
    bank_account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name='statements')
    statement_date = models.DateField()
    opening_balance = models.DecimalField(max_digits=15, decimal_places=2)
    closing_balance = models.DecimalField(max_digits=15, decimal_places=2)
    is_reconciled = models.BooleanField(default=False)
    reconciled_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='reconciled_statements')
    reconciled_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    history = HistoricalRecords()
    
    class Meta:
        ordering = ['-statement_date']
        unique_together = ['bank_account', 'statement_date']
        verbose_name = _('Extrato Bancário')
        verbose_name_plural = _('Extratos Bancários')
    
    def __str__(self):
        return f"{self.bank_account} - {self.statement_date}"