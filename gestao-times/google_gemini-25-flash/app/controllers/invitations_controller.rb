class InvitationsController < ApplicationController
  skip_before_action :authenticate_user!, only: [:accept, :register]
  before_action :set_company, only: [:new, :create]
  before_action :set_invitation, only: [:accept, :register]

  # GET /companies/:company_id/invitations/new
  def new
    @invitation = @company.invitations.build
    authorize @invitation
    @teams = @company.teams
  end

  # POST /companies/:company_id/invitations
  def create
    @invitation = @company.invitations.build(invitation_params)
    @invitation.invited_by = current_user
    authorize @invitation

    if @invitation.save
      InvitationMailer.invite_email(@invitation).deliver_later
      redirect_to company_path(@company), notice: 'Convite enviado com sucesso.'
    else
      @teams = @company.teams
      render :new, status: :unprocessable_entity
    end
  end

  # GET /invitations/:token/accept
  def accept
    if @invitation.accepted?
      redirect_to new_user_session_path, alert: 'Este convite já foi aceito.'
    elsif @invitation.expired?
      redirect_to new_user_session_path, alert: 'Este convite expirou.'
    else
      # Renderiza a página de registro com o token pré-preenchido
      @user = User.new(email: @invitation.email)
      render 'devise/registrations/new_from_invitation'
    end
  end

  # POST /invitations/:token/register
  def register
    if @invitation.accepted?
      redirect_to new_user_session_path, alert: 'Este convite já foi aceito.'
      return
    end

    @user = User.new(user_params.merge(email: @invitation.email))
    @user.skip_confirmation! # Pula a confirmação por e-mail, já que o convite já validou o e-mail

    if @user.save
      @invitation.accept!(@user)
      sign_in(@user)
      redirect_to root_path, notice: 'Sua conta foi criada e o convite aceito com sucesso!'
    else
      render 'devise/registrations/new_from_invitation', status: :unprocessable_entity
    end
  end

  private

  def set_company
    @company = Company.find(params[:company_id])
  end

  def set_invitation
    @invitation = Invitation.find_by!(token: params[:token])
  end

  def invitation_params
    params.require(:invitation).permit(:email, :role, :team_id)
  end

  def user_params
    params.require(:user).permit(:first_name, :last_name, :password, :password_confirmation)
  end
end
