# Team Management System

Sistema de gestão de times para empresas de tecnologia desenvolvido com Ruby on Rails.

## Funcionalidades

### Administrador da Empresa
- Criar e gerenciar a conta da empresa
- Criar e gerenciar times
- Convidar membros por e-mail
- Gerenciar todos os usuários
- Visualizar atividades e relatórios

### Líder de Time
- Gerenciar apenas seu time
- Criar tarefas
- Atribuir tarefas aos membros
- Acompanhar o progresso das tarefas
- Visualizar membros do time

### Desenvolvedor
- Visualizar tarefas atribuídas
- Atualizar status das tarefas
- Registrar horas trabalhadas
- Visualizar histórico de tarefas

### Recursos Gerais
- Perfil de usuário com informações pessoais
- Alteração de senha
- Recuperação de senha por e-mail
- Convites por e-mail com token
- Banco de dados PostgreSQL
- Interface responsiva com Bootstrap 5

## Requisitos

- Ruby 3.2.0
- Rails 7.0.0
- PostgreSQL 12+
- Node.js 14+

## Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd team-management
```

2. Instale as dependências:
```bash
bundle install
yarn install
```

3. Configure o banco de dados:
```bash
cp .env.example .env
# Edite .env com suas configurações
rails db:create
rails db:migrate
```

4. Configure as variáveis de ambiente:
```bash
# Edite .env com suas credenciais SendGrid e outras configurações
```

5. Inicie o servidor:
```bash
rails server
```

Acesse http://localhost:3000

## Estrutura do Projeto

```
app/
├── controllers/
│   ├── admin/
│   ├── team_leader/
│   ├── developer/
│   └── ...
├── models/
│   ├── user.rb
│   ├── company.rb
│   ├── team.rb
│   ├── task.rb
│   ├── time_log.rb
│   ├── invitation.rb
│   └── activity_log.rb
├── views/
│   ├── admin/
│   ├── team_leader/
│   ├── developer/
│   ├── profile/
│   ├── password_resets/
│   ├── invitations/
│   └── shared/
├── mailers/
│   └── user_mailer.rb
└── policies/
    └── ...
db/
├── migrate/
└── seeds.rb
config/
├── routes.rb
├── database.yml
└── environments/
```

## Modelos de Dados

### User
- Email, senha, nome, sobrenome
- Função (admin, team_leader, developer)
- Empresa e time
- Telefone, bio, avatar
- Tokens de recuperação de senha e convite

### Company
- Nome, slug, descrição
- Proprietário (usuário admin)
- Website, indústria, número de funcionários

### Team
- Nome, descrição
- Empresa
- Líder (usuário team_leader)
- Membros (usuários)

### Task
- Título, descrição
- Time
- Atribuído a (usuário)
- Criado por (usuário)
- Status (pending, in_progress, completed, cancelled)
- Prioridade (low, medium, high, urgent)
- Data de vencimento
- Horas estimadas e reais

### TimeLog
- Tarefa
- Usuário
- Horas
- Descrição
- Data

### Invitation
- Email
- Empresa
- Time (opcional)
- Convidado por (usuário)
- Token
- Função
- Data de envio e aceitação

### ActivityLog
- Usuário
- Empresa
- Ação
- Tipo de recurso
- ID do recurso
- Detalhes

## Autenticação e Autorização

- Devise para autenticação
- Pundit para autorização
- Três níveis de acesso: admin, team_leader, developer
- Políticas de acesso baseadas em funções

## Email

- SendGrid para envio de e-mails
- Convites com token de 7 dias
- Recuperação de senha com token
- Notificações de tarefas

## Testes

```bash
rails test
# ou
rspec
```

## Deployment

Para fazer deploy em produção:

1. Configure as variáveis de ambiente
2. Execute as migrações: `rails db:migrate RAILS_ENV=production`
3. Compile os assets: `rails assets:precompile RAILS_ENV=production`
4. Inicie o servidor: `rails server -e production`

## Licença

MIT
