module Admin
  class UsersController < ApplicationController
    before_action :check_admin
    before_action :set_user, only: [:show, :destroy]

    def index
      @users = current_user.company.users.page(params[:page]).per(10)
    end

    def show
      @tasks = @user.assigned_tasks
      @time_logs = @user.time_logs.recent.limit(10)
    end

    def destroy
      @user.update(active: false)
      current_user.company.log_activity(current_user, 'deactivated_user', 'User', @user.id)
      redirect_to admin_users_path, notice: 'Usuário desativado com sucesso.'
    end

    private

    def set_user
      @user = User.find(params[:id])
    end

    def check_admin
      redirect_to root_path unless current_user.admin?
    end
  end
end
