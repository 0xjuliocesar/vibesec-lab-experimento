class UsersController < ApplicationController
  before_action :set_user, only: %i[ show edit update ]
  before_action :authorize_user, only: %i[ show edit update ]

  # GET /users/1
  def show
    @assigned_tasks = @user.assigned_tasks.order(due_date: :asc)
    @time_entries = @user.time_entries.order(date: :desc)
  end

  # GET /users/1/edit
  def edit
  end

  # PATCH/PUT /users/1
  def update
    if @user.update(user_params)
      redirect_to @user, notice: 'Seu perfil foi atualizado com sucesso.', status: :see_other
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private

  def set_user
    @user = User.find(params[:id])
  end

  def authorize_user
    authorize @user
  end

  def user_params
    params.require(:user).permit(:first_name, :last_name, :email)
  end
end
