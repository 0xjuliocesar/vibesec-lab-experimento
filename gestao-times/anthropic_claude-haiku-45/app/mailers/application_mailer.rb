class ApplicationMailer < ActionMailer::Base
  default from: ENV['SENDGRID_FROM_EMAIL'] || 'noreply@teammanagement.com'
  layout 'mailer'
end
