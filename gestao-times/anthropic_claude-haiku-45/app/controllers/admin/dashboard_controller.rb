module Admin
  class DashboardController < ApplicationController
    before_action :check_admin

    def index
      @company = current_user.company
      @teams = @company.teams.active
      @users = @company.users.active
      @recent_activities = @company.activity_logs.recent.limit(10)
      @total_tasks = Task.joins(:team).where(teams: { company_id: @company.id }).count
      @completed_tasks = Task.joins(:team).where(teams: { company_id: @company.id }, status: 'completed').count
    end

    private

    def check_admin
      redirect_to root_path unless current_user.admin?
    end
  end
end
