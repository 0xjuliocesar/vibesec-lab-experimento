class DashboardController < ApplicationController
  def index
    if current_user.admin?
      redirect_to admin_dashboard_path
    elsif current_user.team_leader?
      redirect_to team_leader_dashboard_path
    else
      redirect_to developer_dashboard_path
    end
  end
end
