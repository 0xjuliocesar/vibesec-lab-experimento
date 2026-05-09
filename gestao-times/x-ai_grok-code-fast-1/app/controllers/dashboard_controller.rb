class DashboardController < ApplicationController
  skip_load_and_authorize_resource

  def index
    if current_user.admin?
      @teams = Team.all
    elsif current_user.leader?
      @teams = current_user.led_teams
    else
      @tasks = current_user.tasks
    end
  end
end