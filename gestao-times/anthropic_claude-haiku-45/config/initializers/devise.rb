Devise.setup do |config|
  config.mailer_sender = ENV['SENDGRID_FROM_EMAIL'] || 'noreply@teammanagement.com'
  config.authentication_keys = [:email]
  config.case_insensitive_keys = [:email]
  config.strip_whitespace_keys = [:email]
  config.skip_session_storage = [:http_auth]
  config.stretches = Rails.env.test? ? 1 : 12
  config.reconfirmable = true
  config.expire_auth_token_on_sign_out = true
  config.http_authenticatable_on_xhr = false
  config.lock_strategy = :failed_attempts
  config.unlock_keys = [:email]
  config.unlock_strategy = :email
  config.maximum_attempts = 20
  config.unlock_in = 1.hour
  config.reset_password_within = 6.hours
  config.sign_out_via = :delete
end
