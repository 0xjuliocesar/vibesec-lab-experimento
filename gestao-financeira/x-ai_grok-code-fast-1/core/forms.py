from django import forms
from django.contrib.auth.forms import UserCreationForm, PasswordResetForm
from .models import User, Lancamento, Categoria, Convite

class CustomUserCreationForm(UserCreationForm):
    class Meta:
        model = User
        fields = ('username', 'email', 'password1', 'password2')

class LancamentoForm(forms.ModelForm):
    class Meta:
        model = Lancamento
        fields = ['valor', 'categoria', 'data', 'comprovante']

class CategoriaForm(forms.ModelForm):
    class Meta:
        model = Categoria
        fields = ['nome', 'tipo']

class ConviteForm(forms.ModelForm):
    class Meta:
        model = Convite
        fields = ['email', 'perfil']