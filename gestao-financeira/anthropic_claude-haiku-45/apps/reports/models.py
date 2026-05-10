from django.db import models
from django.utils.translation import gettext_lazy as _

class Report(models.Model):
    REPORT_TYPES = [
        ('cash_flow', 'Fluxo de Caixa'),
        ('dre', 'DRE'),
        ('summary', 'Resumo'),
    ]
    
    company = models.ForeignKey('companies.Company', on_delete=models.CASCADE, related_name='reports')
    report_type = models.CharField(max_length=20, choices=REPORT_TYPES)
    start_date = models.DateField()
    end_date = models.DateField()
    generated_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True)
    data = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = _('Relatório')
        verbose_name_plural = _('Relatórios')
    
    def __str__(self):
        return f"{self.get_report_type_display()} - {self.start_date} a {self.end_date}"