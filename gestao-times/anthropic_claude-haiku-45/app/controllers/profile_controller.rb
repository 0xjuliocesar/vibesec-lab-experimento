class ProfileController < ApplicationController
  before_action :set_user

  def show
    @tasks = @user.assigned_tasks.limit(10)
    @time_logs = @user.time_logs.recent.limit(10)
  end

  def edit
  end

  def update
    if @user.update(profile_params)
      redirect_to profile_path, notice: 'Perfil atualizado com sucesso.'
    else
      render :edit
    end
  end

  private

  def set_user
    @user = current_user
  end

  def profile_params
    params.require(:user).permit(:first_name, :last_name, :phone, :bio)
  end
end
