require_relative "config/application"

Rails.application.initialize!
Rails::Server.new.tap do |server|
  ENV["RAILS_ENV"] ||= ENV["RACK_ENV"] || "development"
  puts "=> #{ENV["RAILS_ENV"]} environment"
  server.start
end
