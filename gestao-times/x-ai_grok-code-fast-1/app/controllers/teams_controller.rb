class TeamsController < ApplicationController
  load_and_authorize_resource

  def index
    @teams = current_user.admin? ? Team.all : current_user.led_teams
  end

  def show
    @team = Team.find(params[:id])
    @members = @team.members
    @tasks = @team.tasks
  end

  def new
    @team = Team.new
  end

  def create
    @team = Team.new(team_params)
    @team.leader = current_user if current_user.admin?
    if @team.save
      redirect_to @team, notice: 'Team created.'
    else
      render :new
    end
  end

  def invite_member
    @team = Team.find(params[:id])
    email = params[:email]
    invitation = @team.invitations.create(email: email, invited_by: current_user)
    InvitationMailer.invite(invitation).deliver_later
    redirect_to @team, notice: 'Invitation sent.'
  end

  private

  def team_params
    params.require(:team).permit(:name, :description, :leader_id)
  end
end