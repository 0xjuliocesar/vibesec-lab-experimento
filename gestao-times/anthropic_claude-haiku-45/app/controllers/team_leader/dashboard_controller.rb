module TeamLeader
  class DashboardController < ApplicationController
    before_action :check_team_leader

    def index
      @team = current_user.led_teams.first
      if @team
        @tasks = @team.tasks.limit(10)
        @members = @team.users
        @pending_tasks = @team.tasks.pending.count
        @in_progress_tasks = @team.tasks.in_progress.count
        @completed_tasks = @team.tasks.completed.count
      end
    end

    private

    def check_team_leader
      redirect_to root_path unless current_user.team_leader?
    end
  end
end
