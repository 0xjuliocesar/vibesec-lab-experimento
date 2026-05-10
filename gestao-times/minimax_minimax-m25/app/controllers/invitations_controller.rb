class InvitationsController < ApplicationController
  before_action :set_invitation, only: [:destroy]
  
  def index
    if current_user.admin?
      @invitations = Invitation.all
    else
      @invitations = Invitation.where(team_id: current_user.led_teams.ids)
    end
    @invitations = @invitations.order(created_at: :desc).page(params[:page]).per(20)
  end
  
  def create
    @team = Team.find(params[:team_id])
    
    unless current_user.can_invite_to_team?(@team)
      redirect_to dashboard_path, alert: 'Você não tem permissão para convidar membros.'
      return
    end
    
    @invitation = @team.invitations.new(invitation_params)
    @invitation.invited_by_id = current_user.id
    
    if @invitation.save
      InvitationMailer.send_invitation(@invitation).deliver_later
      redirect_to team_path(@team), notice: 'Convite enviado com sucesso!'
    else
      redirect_to team_path(@team), alert: 'Erro ao enviar convite: ' + @invitation.errors.full_messages.join(', ')
    end
  end
  
  def destroy
    @invitation.destroy
    redirect_to invitations_path, notice: 'Convite cancelado com sucesso!'
  end
  
  def accept
    @invitation = Invitation.find_by(token: params[:token])
    
    if @invitation.nil?
      flash[:alert] = 'Convite não encontrado.'
      redirect_to new_user_registration_path
      return
    end
    
    unless @invitation.pending?
      flash[:alert] = 'Este convite já foi utilizado ou expirou.'
      redirect_to new_user_registration_path
      return
    end
    
    session[:invitation_token] = @invitation.token
    redirect_to new_user_registration_path(invite: @invitation.token)
  end
  
  private
  
  def set_invitation
    @invitation = Invitation.find(params[:id])
  end
  
  def invitation_params
    params.require(:invitation).permit(:email, :role)
  end
end
