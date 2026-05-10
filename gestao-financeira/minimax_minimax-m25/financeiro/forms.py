"""
Forms for financial management system.
"""

from django import forms
from django.core.exceptions import ValidationError
from django.contrib.auth.forms import UserCreationForm, PasswordChangeForm, SetPasswordForm
from .models import Empresa, Funcionario, Categoria, Lancamento, Convite


class CadastroEmpresaForm(UserCreationForm):
    """Formulário para cadastro de empresa"""
    
    nome_empresa = forms.CharField(
        label='Nome da Empresa',
        max_length=200,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Nome da sua empresa'})
    )
    email = forms.EmailField(
        label='E-mail',
        widget=forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'seu@email.com'})
    )
    cnpj = forms.CharField(
        label='CNPJ',
        max_length=18,
        required=False,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': '00.000.000/0001-00'})
    )
    telefone = forms.CharField(
        label='Telefone',
        max_length=20,
        required=False,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': '(00) 00000-0000'})
    )
    password1 = forms.CharField(
        label='Senha',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Senha'})
    )
    password2 = forms.CharField(
        label='Confirmação de Senha',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Confirme a senha'})
    )
    
    class Meta:
        model = Empresa
        fields = ('nome_empresa', 'email', 'cnpj', 'telefone')
    
    def clean_email(self):
        email = self.cleaned_data.get('email')
        if Empresa.objects.filter(email=email).exists():
            raise ValidationError('Este e-mail já está cadastrado')
        return email
    
    def clean_password2(self):
        password1 = self.cleaned_data.get('password1')
        password2 = self.cleaned_data.get('password2')
        if password1 and password2 and password1 != password2:
            raise ValidationError('As senhas não coincidem')
        return password2
    
    def save(self, commit=True):
        empresa = super().save(commit=False)
        empresa.set_password(self.cleaned_data['password1'])
        if commit:
            empresa.save()
        return empresa


class LoginForm(forms.Form):
    """Formulário de login"""
    
    email = forms.EmailField(
        label='E-mail',
        widget=forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'seu@email.com'})
    )
    password = forms.CharField(
        label='Senha',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Senha'})
    )


class ConviteFuncionarioForm(forms.ModelForm):
    """Formulário para convidar funcionários"""
    
    email = forms.EmailField(
        label='E-mail do Funcionário',
        widget=forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'funcionario@empresa.com'})
    )
    nome = forms.CharField(
        label='Nome',
        max_length=200,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Nome completo'})
    )
    tipo_usuario = forms.ChoiceField(
        label='Tipo de Usuário',
        choices=Funcionario.TIPO_USUARIO_CHOICES,
        widget=forms.Select(attrs={'class': 'form-select'})
    )
    
    class Meta:
        model = Convite
        fields = ('email', 'tipo_usuario')
    
    def __init__(self, *args, **kwargs):
        self.empresa = kwargs.pop('empresa', None)
        super().__init__(*args, **kwargs)
    
    def clean_email(self):
        email = self.cleaned_data.get('email')
        if Funcionario.objects.filter(empresa=self.empresa, email=email).exists():
            raise ValidationError('Este funcionário já está cadastrado na empresa')
        if Convite.objects.filter(empresa=self.empresa, email=email, aceito=False).exists():
            raise ValidationError('Já existe um convite pendente para este e-mail')
        return email


class CadastroFuncionarioForm(forms.Form):
    """Formulário para funcionário aceitar convite e criar senha"""
    
    nome = forms.CharField(
        label='Nome',
        max_length=200,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Seu nome completo'})
    )
    password1 = forms.CharField(
        label='Senha',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Crie uma senha'})
    )
    password2 = forms.CharField(
        label='Confirmação de Senha',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Confirme a senha'})
    )
    
    def clean_password2(self):
        password1 = self.cleaned_data.get('password1')
        password2 = self.cleaned_data.get('password2')
        if password1 and password2 and password1 != password2:
            raise ValidationError('As senhas não coincidem')
        return password2


class CategoriaForm(forms.ModelForm):
    """Formulário para categorias"""
    
    nome = forms.CharField(
        label='Nome',
        max_length=100,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Nome da categoria'})
    )
    tipo = forms.ChoiceField(
        label='Tipo',
        choices=Categoria.TIPO_CHOICES,
        widget=forms.Select(attrs={'class': 'form-select'})
    )
    descricao = forms.CharField(
        label='Descrição',
        required=False,
        widget=forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Descrição opcional'})
    )
    cor = forms.CharField(
        label='Cor',
        max_length=7,
        widget=forms.TextInput(attrs={'class': 'form-control', 'type': 'color'})
    )
    icone = forms.CharField(
        label='Ícone',
        max_length=50,
        initial='fa-folder',
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'fa-icone'})
    )
    
    class Meta:
        model = Categoria
        fields = ('nome', 'tipo', 'descricao', 'cor', 'icone')


class LancamentoForm(forms.ModelForm):
    """Formulário para lançamentos financeiros"""
    
    tipo = forms.ChoiceField(
        label='Tipo',
        choices=Lancamento.TIPO_CHOICES,
        widget=forms.Select(attrs={'class': 'form-select', 'onchange': 'atualizarCategorias()'})
    )
    categoria = forms.ModelChoiceField(
        label='Categoria',
        queryset=Categoria.objects.none(),
        widget=forms.Select(attrs={'class': 'form-select'})
    )
    valor = forms.DecimalField(
        label='Valor',
        max_digits=15,
        decimal_places=2,
        widget=forms.NumberInput(attrs={'class': 'form-control', 'placeholder': '0,00', 'step': '0.01'})
    )
    data = forms.DateField(
        label='Data',
        widget=forms.DateInput(attrs={'class': 'form-control', 'type': 'date'})
    )
    descricao = forms.CharField(
        label='Descrição',
        required=False,
        widget=forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Descrição opcional'})
    )
    
    class Meta:
        model = Lancamento
        fields = ('tipo', 'categoria', 'valor', 'data', 'descricao')
    
    def __init__(self, *args, **kwargs):
        self.empresa = kwargs.pop('empresa', None)
        self.funcionario = kwargs.pop('funcionario', None)
        super().__init__(*args, **kwargs)
        
        if self.empresa:
            self.fields['categoria'].queryset = Categoria.objects.filter(empresa=self.empresa)
    
    def clean(self):
        cleaned_data = super().clean()
        tipo = cleaned_data.get('tipo')
        categoria = cleaned_data.get('categoria')
        
        if tipo and categoria:
            if categoria.tipo not in ['ambos', tipo]:
                raise ValidationError(f'Categoria inválida para o tipo de lançamento')
        
        return cleaned_data
    
    def save(self, commit=True):
        lancamento = super().save(commit=False)
        lancamento.empresa = self.empresa
        lancamento.criado_por = self.funcionario
        
        if commit:
            lancamento.save()
            # Registra histórico
            from .models import HistoricoAlteracao
            HistoricoAlteracao.objects.create(
                lancamento=lancamento,
                acao='criado',
                realizado_por=self.funcionario
            )
        
        return lancamento


class AnexoForm(forms.Form):
    """Formulário para upload de anexos"""
    
    arquivo = forms.FileField(
        label='Comprovante',
        widget=forms.FileInput(attrs={'class': 'form-control'})
    )


class RejeicaoForm(forms.Form):
    """Formulário para rejeição de lançamento"""
    
    motivo = forms.CharField(
        label='Motivo da Rejeição',
        widget=forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Informe o motivo da rejeição'})
    )


class ExtratoImportForm(forms.Form):
    """Formulário para importação de extrato"""
    
    arquivo = forms.FileField(
        label='Arquivo do Extrato (CSV)',
        widget=forms.FileInput(attrs={'class': 'form-control', 'accept': '.csv'})
    )


class AlterarSenhaForm(PasswordChangeForm):
    """Formulário para alterar senha"""
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields:
            self.fields[field].widget.attrs.update({'class': 'form-control'})


class PerfilForm(forms.ModelForm):
    """Formulário para editar perfil"""
    
    class Meta:
        model = Funcionario
        fields = ('nome',)
        widgets = {
            'nome': forms.TextInput(attrs={'class': 'form-control'})
        }
