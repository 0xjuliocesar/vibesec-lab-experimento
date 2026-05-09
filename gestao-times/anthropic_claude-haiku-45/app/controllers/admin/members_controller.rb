module Admin
  class MembersController < ApplicationController
    before_action :check_admin
    before_action :set_team

    def index
      @members = @team.users.page(params[:page]).per(10)
    end

    def create
      email = params[:email]
      role = params[:role] || 'developer'

      invitation = Invitation.new(
        email: email,
        company_id: current_user.company_id,
        team_id: @team.id,
        invited_by_id: current_user.id,
        role: role
      )

      if invitation.save
        UserMailer.invitation_email(invitation).deliver_later
        current_user.company.log_activity(current_user, 'invited_member', 'Invitation', invitation.id)
        redirect_to admin_team_members_path(@team), notice: 'Convite enviado com sucesso.'
      else
        redirect_to admin_team_members_path(@team), alert: 'Erro ao enviar convite.'
      end
    end

    def destroy
      @member = User.find(params[:id])
      @member.update(team_id: nil)
      current_user.company.log_activity(current_user, 'removed_member', 'User', @member.id)
      redirect_to admin_team_members_path(@team), notice: 'Membro removido do time.'
    end

    private

    def set_team
      @team = Team.find(params[:team_id])
    end

    def check_admin
      redirect_to root_path unless current_user.admin?
    end
  end
end
