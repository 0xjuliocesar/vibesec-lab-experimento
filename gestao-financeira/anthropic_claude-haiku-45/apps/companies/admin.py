from django.contrib import admin
from .models import Company, BankAccount, BankStatement

@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ['name', 'cnpj', 'owner', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'cnpj']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(BankAccount)
class BankAccountAdmin(admin.ModelAdmin):
    list_display = ['bank_name', 'account_number', 'company', 'current_balance', 'is_active']
    list_filter = ['is_active', 'account_type']
    search_fields = ['bank_name', 'account_number']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(BankStatement)
class BankStatementAdmin(admin.ModelAdmin):
    list_display = ['bank_account', 'statement_date', 'opening_balance', 'closing_balance', 'is_reconciled']
    list_filter = ['is_reconciled', 'statement_date']
    search_fields = ['bank_account__account_number']
    readonly_fields = ['created_at', 'updated_at']