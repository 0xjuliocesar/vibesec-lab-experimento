class DashboardController < ApplicationController
  skip_before_action :authenticate_user!, only: [:index]
  
  def index
    if user_signed_in?
      @user = current_user
      
      if @user.admin?
        @teams = Team.all
        @all_tasks = Task.active.order(created_at: :desc).limit(10)
        @pending_invitations = Invitation.pending
        @total_users = User.count
        @total_teams = Team.count
      elsif @user.leader?
        @teams = Team.where(leader_id: @user.id)
        @team = @teams.first
        @team_tasks = @team&.tasks&.active&.order(created_at: :desc)&.limit(10)
        @team_members = @team&.active_members || []
      else
        @my_tasks = @user.assigned_tasks.active.order(priority: :desc, due_date: :asc)
      end
    end
  end
end
