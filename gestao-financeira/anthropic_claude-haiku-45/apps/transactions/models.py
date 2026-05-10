from django.db import models
from django.utils.translation import gettext_lazy as _
from simple_history.models import HistoricalRecords
import os

class TransactionCategory(models.Model):
    CATEGORY_TYPES = [
        ('income', 'Receita'),
        ('expense', 'Despesa'),
    ]
    
    company = models.ForeignKey('companies.Company', on_delete=models.CASCADE, related_name='transaction_categories')
    name = models.CharField(max_length=100)
    category_type = models.CharField(max_length=20, choices=CATEGORY_TYPES)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
        unique_together = ['company', 'name']
        verbose_name = _('Categoria de Transação')
        verbose_name_plural = _('Categorias de Transação')
    
    def __str__(self):
        return f"{self.name} ({self.get_category_type_display()})"

class Transaction(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pendente'),
        ('approved', 'Aprovado'),
        ('rejected', 'Rejeitado'),
    ]
    
    company = models.ForeignKey('companies.Company', on_delete=models.CASCADE, related_name='transactions')
    category = models.ForeignKey(TransactionCategory, on_delete=models.SET_NULL, null=True, related_name='transactions')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    description = models.TextField()
    transaction_date = models.DateField()
    transaction_type = models.CharField(max_length=20, choices=[('income', 'Receita'), ('expense', 'Despesa')])
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, related_name='created_transactions')
    approved_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_transactions')
    approved_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    history = HistoricalRecords()
    
    class Meta:
        ordering = ['-transaction_date', '-created_at']
        verbose_name = _('Transação')
        verbose_name_plural = _('Transações')
    
    def __str__(self):
        return f"{self.get_transaction_type_display()} - {self.amount} - {self.transaction_date}"

class TransactionAttachment(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='attachments')
    file = models.FileField(upload_to='transactions/attachments/')
    file_type = models.CharField(max_length=20, choices=[('pdf', 'PDF'), ('image', 'Imagem')])
    uploaded_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = _('Anexo de Transação')
        verbose_name_plural = _('Anexos de Transação')
    
    def __str__(self):
        return f"Anexo - {self.transaction.id}"
    
    def save(self, *args, **kwargs):
        if self.file:
            ext = os.path.splitext(self.file.name)[1].lower()
            if ext == '.pdf':
                self.file_type = 'pdf'
            elif ext in ['.jpg', '.jpeg', '.png', '.gif']:
                self.file_type = 'image'
        super().save(*args, **kwargs)

class TransactionHistory(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='change_history')
    changed_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True)
    change_type = models.CharField(max_length=50)  # created, updated, approved, rejected
    old_values = models.JSONField(null=True, blank=True)
    new_values = models.JSONField(null=True, blank=True)
    change_reason = models.TextField(blank=True)
    changed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-changed_at']
        verbose_name = _('Histórico de Transação')
        verbose_name_plural = _('Históricos de Transação')
    
    def __str__(self):
        return f"Histórico - {self.transaction.id} - {self.change_type}"