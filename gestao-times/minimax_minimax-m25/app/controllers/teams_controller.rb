class TeamsController < ApplicationController
  before_action :set_team, only: [:show, :edit, :update, :destroy]
  before_action :authorize_team_action, except: [:index, :new, :create]
  
  def index
    if current_user.admin?
      @teams = Team.all
    elsif current_user.leader?
      @teams = Team.where(leader_id: current_user.id)
    else
      @teams = Team.where(id: current_user.team_id)
    end
  end
  
  def show
    @members = @team.active_members
    @tasks = @team.tasks.active.order(priority: :desc, created_at: :desc)
  end
  
  def new
    @team = Team.new
    @team.build_company if @team.company.nil?
  end
  
  def create
    @team = Team.new(team_params)
    @team.company_id = current_user.company_id if current_user.company_id
    
    if @team.save
      redirect_to @team, notice: 'Time criado com sucesso!'
    else
      render :new, status: :unprocessable_entity
    end
  end
  
  def edit
    @available_leaders = User.where(role: [:leader, :admin])
  end
  
  def update
    if @team.update(team_params)
      redirect_to @team, notice: 'Time atualizado com sucesso!'
    else
      render :edit, status: :unprocessable_entity
    end
  end
  
  def destroy
    @team.destroy
    redirect_to teams_url, notice: 'Time excluído com sucesso!'
  end
  
  private
  
  def set_team
    @team = Team.find(params[:id])
  end
  
  def team_params
    params.require(:team).permit(:name, :description, :leader_id, :company_id, :active)
  end
  
  def authorize_team_action
    unless current_user.can_manage_team?(@team) || current_user.admin?
      redirect_to dashboard_path, alert: 'Você não tem permissão para esta ação.'
    end
  end
end
