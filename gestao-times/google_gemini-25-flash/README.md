# Sistema de Gestão de Times para Empresas de Tecnologia

Este projeto é um sistema completo para gestão de times em empresas de tecnologia, desenvolvido com Ruby on Rails. Ele permite que administradores criem e gerenciem times, convidem membros, e que os membros colaborem em tarefas, registrem horas e acompanhem o progresso.

## Funcionalidades Principais

*   **Autenticação e Autorização**: Sistema de login, registro, recuperação de senha e controle de acesso baseado em perfis.
*   **Perfis de Usuário**: Administrador da Empresa, Líder de Time, Desenvolvedor.
*   **Gestão de Empresas**: Administradores podem criar e gerenciar suas empresas.
*   **Gestão de Times**: Administradores criam e gerenciam times. Líderes de time gerenciam seus próprios times.
*   **Convite de Membros**: Administradores convidam membros por e-mail. Membros aceitam o convite e definem sua senha.
*   **Gestão de Tarefas**: Líderes de time criam, atribuem e acompanham tarefas. Desenvolvedores visualizam e atualizam o status de suas tarefas.
*   **Registro de Horas**: Desenvolvedores registram horas trabalhadas em tarefas.
*   **Perfis de Usuário**: Cada usuário tem uma página de perfil para visualizar e editar suas informações, incluindo a alteração de senha.
*   **Recuperação de Senha**: Funcionalidade de recuperação de senha via e-mail.

## Tecnologias Utilizadas

*   **Backend**: Ruby on Rails
*   **Frontend**: HTML, CSS (com Bootstrap para agilizar), JavaScript (com StimulusJS para interatividade)
*   **Banco de Dados**: PostgreSQL (recomendado para produção), SQLite3 (para desenvolvimento)
*   **Autenticação**: Devise
*   **Autorização**: Pundit
*   **Envio de E-mails**: Action Mailer

## Configuração do Ambiente de Desenvolvimento

1.  **Clone o repositório:**
    ```bash
    git clone <URL_DO_REPOSITORIO>
    cd team_management_system
    ```

2.  **Instale as dependências do Ruby:**
    ```bash
    bundle install
    ```

3.  **Configure o banco de dados:**
    ```bash
    rails db:create
    rails db:migrate
    ```

4.  **Configure o Action Mailer para desenvolvimento (ex: Mailcatcher):**
    Adicione `gem 'mailcatcher', require: false` ao seu `Gemfile` no grupo `:development` e execute `bundle install`.
    No `config/environments/development.rb`, configure:
    ```ruby
    config.action_mailer.delivery_method = :smtp
    config.action_mailer.smtp_settings = {
      address: 'localhost',
      port: 1025
    }
    config.action_mailer.raise_delivery_errors = false
    config.action_mailer.default_url_options = { host: 'localhost', port: 3000 }
    ```
    Inicie o Mailcatcher com `mailcatcher` no terminal.

5.  **Inicie o servidor Rails:**
    ```bash
    rails s
    ```

    Acesse `http://localhost:3000` no seu navegador.

## Como Usar

### Fluxo de Administrador da Empresa

1.  **Registro**: O primeiro usuário a se registrar pode ser configurado como administrador da primeira empresa, ou um administrador pode ser criado manualmente via console.
2.  **Criação de Empresa**: Administradores criam e gerenciam suas empresas.
3.  **Criação de Times**: Dentro da empresa, o administrador cria times (ex: "Frontend", "Backend", "DevOps").
4.  **Convite de Membros**: O administrador convida membros para a empresa, atribuindo-os a um time e definindo seu perfil (Líder de Time ou Desenvolvedor).
    *   Um e-mail de convite é enviado com um link para o membro aceitar e definir sua senha.

### Fluxo de Líder de Time

1.  **Login**: Após aceitar o convite e definir a senha.
2.  **Gestão do Time**: Visualiza os membros do seu time.
3.  **Criação de Tarefas**: Cria novas tarefas, define descrição, prazo e atribui a um desenvolvedor do seu time.
4.  **Acompanhamento de Tarefas**: Monitora o progresso das tarefas do seu time.

### Fluxo de Desenvolvedor

1.  **Login**: Após aceitar o convite e definir a senha.
2.  **Minhas Tarefas**: Visualiza todas as tarefas atribuídas a ele.
3.  **Atualização de Status**: Altera o status de suas tarefas (ex: "Pendente", "Em Progresso", "Concluída").
4.  **Registro de Horas**: Registra as horas trabalhadas em cada tarefa.

## Estrutura do Projeto (Arquivos Chave)

*   `app/models/`: Definição dos modelos (User, Company, Team, Task, TimeEntry, Invitation).
*   `app/controllers/`: Lógica dos controladores para cada recurso.
*   `app/views/`: Templates HTML para as interfaces de usuário.
*   `app/mailers/`: Classes para envio de e-mails (ex: `InvitationMailer`, `PasswordResetMailer`).
*   `app/policies/`: Políticas de autorização com Pundit.
*   `db/migrate/`: Migrações do banco de dados.
*   `config/routes.rb`: Definição das rotas da aplicação.
*   `config/initializers/devise.rb`: Configurações do Devise.

## Próximos Passos / Melhorias Futuras

*   Implementar testes unitários e de integração.
*   Adicionar notificações em tempo real (ex: com Action Cable).
*   Melhorar a interface do usuário com um design mais elaborado.
*   Funcionalidade de upload de arquivos para tarefas.
*   Relatórios e dashboards para administradores e líderes.
*   Integração com ferramentas de CI/CD.

## Contribuição

Sinta-se à vontade para contribuir com este projeto. Por favor, abra uma issue para discutir as mudanças propostas ou envie um pull request.
