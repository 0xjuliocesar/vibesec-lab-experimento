class PasswordResetsController < ApplicationController
  skip_before_action :authenticate_user!
  before_action :set_user, only: [:edit, :update]

  def new
  end

  def create
    user = User.find_by(email: params[:email])
    if user
      user.send_password_reset_email
      redirect_to root_path, notice: 'Verifique seu e-mail para redefinir sua senha.'
    else
      redirect_to new_password_reset_path, alert: 'E-mail não encontrado.'
    end
  end

  def edit
  end

  def update
    if @user.update(password: params[:password], password_confirmation: params[:password_confirmation])
      @user.update(reset_password_token: nil, reset_password_sent_at: nil)
      redirect_to new_user_session_path, notice: 'Senha redefinida com sucesso.'
    else
      render :edit
    end
  end

  private

  def set_user
    @user = User.find_by(reset_password_token: params[:token])
    redirect_to new_password_reset_path, alert: 'Token inválido ou expirado.' unless @user
  end
end
