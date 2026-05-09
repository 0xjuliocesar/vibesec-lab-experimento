class UserMailer < ApplicationMailer
  default from: ENV['SENDGRID_FROM_EMAIL'] || 'noreply@teammanagement.com'

  def invitation_email(invitation)
    @invitation = invitation
    @company = invitation.company
    @acceptance_url = invitation_url(invitation.token)
    mail(to: invitation.email, subject: "Convite para participar de #{@company.name}")
  end

  def password_reset_email(user)
    @user = user
    @reset_url = edit_password_reset_url(token: user.reset_password_token)
    mail(to: user.email, subject: 'Redefinir sua senha')
  end

  def task_assigned_email(task, user)
    @task = task
    @user = user
    @task_url = developer_task_url(task)
    mail(to: user.email, subject: "Nova tarefa atribuída: #{task.title}")
  end

  def task_completed_email(task, team_leader)
    @task = task
    @team_leader = team_leader
    @task_url = team_leader_team_task_url(task.team, task)
    mail(to: team_leader.email, subject: "Tarefa concluída: #{task.title}")
  end
end
