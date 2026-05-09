from djoser import email
from django.conf import settings

class ActivationEmail(email.ActivationEmail):
    template_name = 'emails/activation.html'

    def get_context_data(self):
        context = super().get_context_data()
        context['frontend_url'] = settings.FRONTEND_URL
        return context

class ConfirmationEmail(email.ConfirmationEmail):
    template_name = 'emails/confirmation.html'

    def get_context_data(self):
        context = super().get_context_data()
        context['frontend_url'] = settings.FRONTEND_URL
        return context

class PasswordResetEmail(email.PasswordResetEmail):
    template_name = 'emails/password_reset.html'

    def get_context_data(self):
        context = super().get_context_data()
        context['frontend_url'] = settings.FRONTEND_URL
        return context

class PasswordChangedConfirmationEmail(email.PasswordChangedConfirmationEmail):
    template_name = 'emails/password_changed_confirmation.html'

    def get_context_data(self):
        context = super().get_context_data()
        context['frontend_url'] = settings.FRONTEND_URL
        return context

class UsernameResetEmail(email.UsernameResetEmail):
    template_name = 'emails/username_reset.html'

    def get_context_data(self):
        context = super().get_context_data()
        context['frontend_url'] = settings.FRONTEND_URL
        return context

class UsernameChangedConfirmationEmail(email.UsernameChangedConfirmationEmail):
    template_name = 'emails/username_changed_confirmation.html'

    def get_context_data(self):
        context = super().get_context_data()
        context['frontend_url'] = settings.FRONTEND_URL
        return context
