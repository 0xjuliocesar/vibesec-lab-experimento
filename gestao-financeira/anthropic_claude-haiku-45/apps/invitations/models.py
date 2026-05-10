from django.db import models
from django.utils.translation import gettext_lazy as _
import secrets

class Invitation(models.Model):
    ROLE_CHOICES = [
        ('accountant', 'Contador'),
        ('operator', 'Operador'),
    ]
    
    company = models.ForeignKey('companies.Company', on_delete=models.CASCADE, related_name='invitations')
    email = models.EmailField()
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    token = models.CharField(max_length=255, unique=True)
    invited_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, related_name='sent_invitations')
    accepted = models.BooleanField(default=False)
    accepted_by = models.OneToOneField('users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='accepted_invitation')
    accepted_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['company', 'email']
        verbose_name = _('Convite')
        verbose_name_plural = _('Convites')
    
    def __str__(self):
        return f"Convite para {self.email} - {self.company.name}"
    
    @staticmethod
    def generate_token():
        return secrets.token_urlsafe(32)