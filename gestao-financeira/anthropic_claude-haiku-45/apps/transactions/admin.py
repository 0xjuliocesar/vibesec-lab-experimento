from django.contrib import admin
from .models import Transaction, TransactionCategory, TransactionAttachment, TransactionHistory

@admin.register(TransactionCategory)
class TransactionCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'category_type', 'company', 'is_active']
    list_filter = ['category_type', 'is_active']
    search_fields = ['name']

@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['id', 'amount', 'transaction_type', 'status', 'transaction_date', 'created_by']
    list_filter = ['status', 'transaction_type', 'transaction_date']
    search_fields = ['description']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(TransactionAttachment)
class TransactionAttachmentAdmin(admin.ModelAdmin):
    list_display = ['transaction', 'file_type', 'uploaded_by', 'uploaded_at']
    list_filter = ['file_type', 'uploaded_at']

@admin.register(TransactionHistory)
class TransactionHistoryAdmin(admin.ModelAdmin):
    list_display = ['transaction', 'change_type', 'changed_by', 'changed_at']
    list_filter = ['change_type', 'changed_at']
    readonly_fields = ['changed_at']