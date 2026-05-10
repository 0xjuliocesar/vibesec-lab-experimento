# Financeiro - Plataforma de Gestão Financeira

Sistema completo de gestão financeira para pequenas empresas, desenvolvido em Django.

## Funcionalidades

### Para o Dono da Empresa
- Cadastro com e-mail e senha
- Painel completo com saldo atual e gráficos
- Convite de funcionários (operador/contador)
- Aprovação de lançamentos
- Visualização e exportação de relatórios em PDF
- Histórico completo de alterações

### Para o Contador
- Aprovação ou rejeição de lançamentos
- Conciliação bancária
- Geração de relatórios de fluxo de caixa
- Geração de relatórios DRE

### Para o Operador
- Lançamento de entradas e saídas
- Anexo de comprovantes (PDF ou imagem)
- Acompanhamento do status dos lançamentos

## Instalação

1. Clone o repositório
2. Crie um ambiente virtual:
   ```
   python -m venv venv
   ```
3. Ative o ambiente virtual:
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`
4. Instale as dependências:
   ```
   pip install -r requirements.txt
   ```
5. Execute as migrações:
   ```
   python manage.py migrate
   ```
6. Crie um superusuário (opcional):
   ```
   python manage.py createsuperuser
   ```
7. Execute o servidor:
   ```
   python manage.py runserver
   ```

## Configuração de E-mail

Edite o arquivo `financeiro/settings.py` para configurar o envio de e-mails:

```python
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.seu-servidor.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'seu-email@dominio.com'
EMAIL_HOST_PASSWORD = 'sua-senha'
DEFAULT_FROM_EMAIL = 'Financeiro <noreply@seu-dominio.com>'
```

## Uso

1. Acesse `http://localhost:8000`
2. Cadastre uma nova empresa
3. Adicione categorias de lançamento
4. Convide funcionários
5. Comece a lançar receitas e despesas

## Tecnologias

- Django 4.x
- Bootstrap 5
- Chart.js
- WeasyPrint (para PDF)
- SQLite (banco de dados)

## Licença

MIT License
