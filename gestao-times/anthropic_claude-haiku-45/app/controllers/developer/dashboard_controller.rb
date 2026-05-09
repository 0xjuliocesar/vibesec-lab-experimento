module Developer
  class DashboardController < ApplicationController
    before_action :check_developer

    def index
      @tasks = current_user.assigned_tasks.limit(10)
      @pending_tasks = current_user.assigned_tasks.pending.count
      @in_progress_tasks = current_user.assigned_tasks.in_progress.count
      @completed_tasks = current_user.assigned_tasks.completed.count
      @total_hours_logged = current_user.total_hours_logged
    end

    private

    def check_developer
      redirect_to root_path unless current_user.developer?
    end
  end
end
