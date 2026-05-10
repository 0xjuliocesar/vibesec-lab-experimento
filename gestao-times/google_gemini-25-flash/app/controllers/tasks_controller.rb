class TasksController < ApplicationController
  before_action :set_team
  before_action :set_task, only: %i[ show edit update destroy ]
  before_action :authorize_task, only: %i[ show edit update destroy ]

  # GET /teams/:team_id/tasks/new
  def new
    @task = @team.tasks.build
    authorize @task
    @developers = @team.users.developer
  end

  # GET /teams/:team_id/tasks/1/edit
  def edit
    @developers = @team.users.developer
  end

  # POST /teams/:team_id/tasks
  def create
    @task = @team.tasks.build(task_params)
    @task.created_by = current_user
    authorize @task

    if @task.save
      redirect_to team_path(@team), notice: 'Tarefa criada com sucesso.'
    else
      @developers = @team.users.developer
      render :new, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /teams/:team_id/tasks/1
  def update
    if @task.update(task_params)
      redirect_to team_path(@team), notice: 'Tarefa atualizada com sucesso.', status: :see_other
    else
      @developers = @team.users.developer
      render :edit, status: :unprocessable_entity
    end
  end

  # DELETE /teams/:team_id/tasks/1
  def destroy
    @task.destroy!
    redirect_to team_path(@team), notice: 'Tarefa excluída com sucesso.', status: :see_other
  end

  private

  def set_team
    @team = Team.find(params[:team_id])
  end

  def set_task
    @task = @team.tasks.find(params[:id])
  end

  def authorize_task
    authorize @task
  end

  def task_params
    params.require(:task).permit(:title, :description, :status, :due_date, :assigned_to_id)
  end
end
