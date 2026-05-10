# Team Management System

Sistema de gestão de times para empresas de tecnologia desenvolvido em Ruby on Rails.

## Funcionalidades

### Administrador
- Criar conta e gerenciar a empresa
- Cadastrar e gerenciar times
- Convidar membros por e-mail
- Visualizar todas as tarefas e progresso

### Líder de Time
- Gerenciar seu time
- Criar tarefas
- Atribuir tarefas aos membros
- Acompanhar progresso

### Desenvolvedor
- Visualizar tarefas atribuídas
- Atualizar status das tarefas
- Registrar horas trabalhadas

### Recursos Comuns
- Perfil de usuário
- Alteração de senha
- Recuperação de senha por e-mail

## Instalação

```bash
# Instalar dependências
bundle install

# Criar banco de dados
rails db:create db:migrate

# Iniciar servidor
rails server
```

## Configuração

Edite o arquivo `config/database.yml` para configurar a conexão com o banco de dados PostgreSQL.

## Perfis de Usuário

- `admin`: Administrador da empresa
- `leader`: Líder de time
- `developer`: Desenvolvedor

## Tecnologias

- Ruby on Rails 7.1
- PostgreSQL
- Bootstrap 5
- Devise para autenticação
