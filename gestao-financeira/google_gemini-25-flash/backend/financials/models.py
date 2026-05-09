from django.db import models
from accounts.models import User
from companies.models import Company

class Category(models.Model):
    name = models.CharField(max_length=100)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='categories')
    is_expense = models.BooleanField(default=True) # True for expense, False for revenue

    class Meta:
        unique_together = ('name', 'company')
        verbose_name_plural = 'categories'

    def __str__(self):
        return f'{self.name} ({self.company.name})'

class FinancialEntry(models.Model):
    class EntryType(models.TextChoices):
        REVENUE = 'REVENUE', 'Revenue'
        EXPENSE = 'EXPENSE', 'Expense'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='financial_entries')
    entry_type = models.CharField(max_length=10, choices=EntryType.choices)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name='financial_entries')
    description = models.TextField(blank=True, null=True)
    entry_date = models.DateField()
    attachment = models.FileField(upload_to='attachments/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='created_entries')
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_entries')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-entry_date', '-created_at']
        verbose_name_plural = 'financial entries'

    def __str__(self):
        return f'{self.entry_type} - {self.value} on {self.entry_date} for {self.company.name}'

class BankStatement(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='bank_statements')
    statement_date = models.DateField()
    initial_balance = models.DecimalField(max_digits=10, decimal_places=2)
    final_balance = models.DecimalField(max_digits=10, decimal_places=2)
    attachment = models.FileField(upload_to='bank_statements/', blank=True, null=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('statement_date', 'company')
        ordering = ['-statement_date']

    def __str__(self):
        return f'Statement for {self.company.name} on {self.statement_date}'

class Reconciliation(models.Model):
    bank_statement = models.OneToOneField(BankStatement, on_delete=models.CASCADE, related_name='reconciliation')
    financial_entry = models.ForeignKey(FinancialEntry, on_delete=models.CASCADE, related_name='reconciliations')
    reconciled_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    reconciled_at = models.DateTimeField(auto_now_add=True)
    amount_reconciled = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        unique_together = ('bank_statement', 'financial_entry')

    def __str__(self):
        return f'Reconciliation of {self.financial_entry} with {self.bank_statement}'

class FinancialEntryHistory(models.Model):
    entry = models.ForeignKey(FinancialEntry, on_delete=models.CASCADE, related_name='history')
    field_name = models.CharField(max_length=100)
    old_value = models.TextField(blank=True, null=True)
    new_value = models.TextField(blank=True, null=True)
    changed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-changed_at']
        verbose_name_plural = 'financial entry history'

    def __str__(self):
        return f'Change on {self.entry} - {self.field_name} from {self.old_value} to {self.new_value}'
