class InvitationsController < ApplicationController
  skip_before_action :authenticate_user!
  before_action :set_invitation

  def show
    redirect_to new_user_session_path if @invitation.expired?
  end

  def update
    if @invitation.expired?
      redirect_to root_path, alert: 'Convite expirado.'
      return
    end

    user = @invitation.accept!(params[:password])
    if user
      sign_in user
      redirect_to root_path, notice: 'Bem-vindo! Sua conta foi criada com sucesso.'
    else
      redirect_to invitation_path(@invitation), alert: 'Erro ao aceitar convite.'
    end
  rescue => e
    redirect_to invitation_path(@invitation), alert: "Erro: #{e.message}"
  end

  private

  def set_invitation
    @invitation = Invitation.find_by(token: params[:id])
    redirect_to root_path, alert: 'Convite não encontrado.' unless @invitation
  end
end
