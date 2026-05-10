class DeviseMailer < Devise::Mailer
  helper :application
  default from: 'noreply@teammanagement.com'
  
  def reset_password_instructions(record, token, opts={})
    @token = token
    @record = record
    opts[:subject] = 'Instruções para redefinir sua senha'
    mail(to: record.email, subject: opts[:subject])
  end
  
  def confirmation_instructions(record, token, opts={})
    @token = token
    @record = record
    opts[:subject] = 'Confirmação de cadastro'
    mail(to: record.email, subject: opts[:subject])
  end
end
