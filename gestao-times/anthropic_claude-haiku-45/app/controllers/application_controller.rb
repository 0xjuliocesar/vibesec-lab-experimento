class ApplicationController < ActionController::Base
  include Pundit::Authorization
  before_action :authenticate_user!
  before_action :set_current_user
  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized

  helper_method :current_user

  private

  def set_current_user
    Current.user = current_user
  end

  def user_not_authorized
    flash[:alert] = 'Você não tem permissão para acessar esta página.'
    redirect_to(request.referrer || root_path)
  end
end
