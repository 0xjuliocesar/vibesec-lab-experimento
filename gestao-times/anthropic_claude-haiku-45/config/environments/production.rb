Rails.application.configure do
  config.cache_classes = true
  config.eager_load = true
  config.consider_all_requests_local = false
  config.action_controller.perform_caching = true
  config.cache_store = :memory_store, { size: 64.megabytes }
  config.public_file_server.enabled = ENV['RAILS_SERVE_STATIC_FILES'].present?

  config.action_mailer.raise_delivery_errors = true
  config.action_mailer.perform_caching = false
  config.action_mailer.delivery_method = :smtp
  config.action_mailer.smtp_settings = {
    address: ENV['SMTP_ADDRESS'],
    port: ENV['SMTP_PORT'],
    authentication: :plain,
    user_name: ENV['SENDGRID_USERNAME'],
    password: ENV['SENDGRID_PASSWORD'],
    enable_starttls_auto: true
  }
  config.action_mailer.default_url_options = { host: ENV['DOMAIN_NAME'] }

  config.active_storage.service = :amazon
  config.active_record.verbose_query_logs = false
  config.active_job.queue_adapter = :sidekiq
  config.log_level = :info
end
