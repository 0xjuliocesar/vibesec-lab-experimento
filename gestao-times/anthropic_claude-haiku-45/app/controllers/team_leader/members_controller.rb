module TeamLeader
  class MembersController < ApplicationController
    before_action :check_team_leader
    before_action :set_team

    def index
      @members = @team.users.page(params[:page]).per(10)
    end

    private

    def set_team
      @team = Team.find(params[:team_id])
    end

    def check_team_leader
      redirect_to root_path unless current_user.team_leader?
    end
  end
end
