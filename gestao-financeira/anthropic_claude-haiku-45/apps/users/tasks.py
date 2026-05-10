from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.urls import reverse
from .models import User

@shared_task
def send_password_reset_email(user_id, token):
    user = User.objects.get(id=user_id)
    reset_url = f"{settings.FRONTEND_URL}/reset-password/{token}"
    
    subject = 'Redefinição de Senha - Sistema Financeiro'
    message = f"""
    Olá {user.first_name},
    
    Você solicitou uma redefinição de senha. Clique no link abaixo para redefinir sua senha:
    
    {reset_url}
    
    Este link expira em 24 horas.
    
    Se você não solicitou esta redefinição, ignore este e-mail.
    
    Atenciosamente,
    Sistema Financeiro
    """
    
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )

@shared_task
def send_invitation_email(invitation_id):
    from apps.invitations.models import Invitation
    invitation = Invitation.objects.get(id=invitation_id)
    
    accept_url = f"{settings.FRONTEND_URL}/accept-invitation/{invitation.token}"
    
    subject = f'Convite para {invitation.company.name} - Sistema Financeiro'
    message = f"""
    Olá,
    
    Você foi convidado para trabalhar como {invitation.get_role_display()} na empresa {invitation.company.name}.
    
    Clique no link abaixo para aceitar o convite e criar sua senha:
    
    {accept_url}
    
    Este link expira em 7 dias.
    
    Atenciosamente,
    Sistema Financeiro
    """
    
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [invitation.email],
        fail_silently=False,
    )