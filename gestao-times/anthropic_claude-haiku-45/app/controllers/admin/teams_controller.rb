module Admin
  class TeamsController < ApplicationController
    before_action :check_admin
    before_action :set_team, only: [:show, :edit, :update, :destroy]
    before_action :set_company

    def index
      @teams = @company.teams.page(params[:page]).per(10)
    end

    def show
      @members = @team.users
      @tasks = @team.tasks
    end

    def new
      @team = @company.teams.build
    end

    def create
      @team = @company.teams.build(team_params)
      if @team.save
        @company.log_activity(current_user, 'created_team', 'Team', @team.id)
        redirect_to admin_team_path(@team), notice: 'Time criado com sucesso.'
      else
        render :new
      end
    end

    def edit
    end

    def update
      if @team.update(team_params)
        @company.log_activity(current_user, 'updated_team', 'Team', @team.id)
        redirect_to admin_team_path(@team), notice: 'Time atualizado com sucesso.'
      else
        render :edit
      end
    end

    def destroy
      @team.destroy
      @company.log_activity(current_user, 'deleted_team', 'Team', @team.id)
      redirect_to admin_teams_path, notice: 'Time deletado com sucesso.'
    end

    private

    def set_team
      @team = Team.find(params[:id])
    end

    def set_company
      @company = current_user.company
    end

    def team_params
      params.require(:team).permit(:name, :description, :leader_id)
    end

    def check_admin
      redirect_to root_path unless current_user.admin?
    end
  end
end
