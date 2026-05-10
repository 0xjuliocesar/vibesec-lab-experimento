# Sistema de Gestão de Times (Team Management System)

Este projeto é um sistema completo para gestão de times em empresas de tecnologia, desenvolvido com Ruby on Rails. Ele permite que administradores criem times, convidem membros, e que líderes e desenvolvedores gerenciem suas tarefas e acompanhem o progresso.

## Funcionalidades Principais

*   **Autenticação e Autorização:** Sistema de login, registro e recuperação de senha.
*   **Perfis de Usuário:**
    *   **Admin da Empresa:** Gerencia todas as empresas, times e usuários.
    *   **Líder de Time:** Gerencia seu time, cria tarefas, atribui a membros e acompanha o progresso.
    *   **Desenvolvedor:** Visualiza suas tarefas, atualiza status e registra horas trabalhadas.
*   **Gestão de Empresas:** Admins podem criar e gerenciar empresas.
*   **Gestão de Times:** Admins e Líderes podem criar, editar e excluir times.
*   **Gestão de Membros:** Admins convidam membros por e-mail. Membros aceitam o convite e criam sua senha.
*   **Gestão de Tarefas:** Líderes criam, atribuem e acompanham tarefas. Desenvolvedores atualizam o status.
*   **Registro de Horas:** Desenvolvedores registram horas trabalhadas em tarefas.
*   **Perfis de Usuário:** Cada usuário tem uma página de perfil para visualizar e editar suas informações.
*   **Recuperação de Senha:** Funcionalidade de recuperação de senha via e-mail.

## Tecnologias Utilizadas

*   **Backend:** Ruby on Rails
*   **Frontend:** HTML, CSS, JavaScript (com Hotwire/Stimulus para interatividade)
*   **Banco de Dados:** PostgreSQL (recomendado)
*   **Autenticação:** Devise
*   **Autorização:** Pundit ou CanCanCan
*   **Envio de E-mails:** Action Mailer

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
    *   Certifique-se de ter o PostgreSQL instalado e rodando.
    *   Crie o arquivo `config/database.yml` (se não existir) e configure suas credenciais do PostgreSQL.
    *   Crie e migre o banco de dados:
        ```bash
        rails db:create
        rails db:migrate
        ```

4.  **Configure o envio de e-mails:**
    *   Edite `config/environments/development.rb` e `config/environments/production.rb` para configurar seu serviço de e-mail (ex: Mailgun, SendGrid, ou SMTP local).

5.  **Execute o servidor:**
    ```bash
    rails s
    ```

6.  **Acesse a aplicação:** Abra seu navegador e vá para `http://localhost:3000`

## Como Usar

1.  **Registro de Admin da Empresa:** O primeiro usuário a se registrar pode ser configurado para ser um admin da empresa, ou um admin pode ser criado manualmente via console.
2.  **Criação de Empresas e Times:** O admin da empresa pode criar empresas e, dentro delas, times.
3.  **Convite de Membros:** O admin da empresa convida membros por e-mail para um time específico.
4.  **Aceitação de Convite:** O membro recebe o e-mail, clica no link, define sua senha e é associado ao time.
5.  **Gestão de Tarefas:** Líderes de time criam e atribuem tarefas. Desenvolvedores visualizam e atualizam.
6.  **Registro de Horas:** Desenvolvedores registram horas em suas tarefas.

## Estrutura do Projeto (Visão Geral)

*   `app/models`: Modelos de dados (User, Company, Team, Task, TimeEntry, Invitation).
*   `app/controllers`: Controladores para lidar com as requisições HTTP.
*   `app/views`: Templates HTML para renderizar as páginas.
*   `app/mailers`: Classes para envio de e-mails (convites, recuperação de senha).
*   `app/javascript`: Código JavaScript (Stimulus, etc.).
*   `app/assets/stylesheets`: Estilos CSS.
*   `db/migrate`: Migrações do banco de dados.
*   `config/routes.rb`: Definição das rotas da aplicação.
*   `config/initializers`: Configurações de gems e inicializadores.

## Contribuição

Sinta-se à vontade para contribuir com o projeto. Por favor, siga as diretrizes de contribuição (a serem definidas).

## Licença

Este projeto está licenciado sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.