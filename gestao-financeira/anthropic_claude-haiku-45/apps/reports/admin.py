from django.contrib import admin
from .models import Report

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['company', 'report_type', 'start_date', 'end_date', 'generated_by', 'created_at']
    list_filter = ['report_type', 'created_at']
    search_fields = ['company__name']
    readonly_fields = ['created_at']