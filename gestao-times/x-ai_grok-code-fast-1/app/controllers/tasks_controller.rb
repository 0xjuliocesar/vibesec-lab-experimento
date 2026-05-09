class TasksController < ApplicationController
  load_and_authorize_resource

  def index
    @tasks = current_user.tasks
  end

  def show
  end

  def new
    @task = Task.new(team_id: params[:team_id])
  end

  def create
    @task = Task.new(task_params)
    if @task.save
      redirect_to @task.team, notice: 'Task created.'
    else
      render :new
    end
  end

  def update
    @task = Task.find(params[:id])
    if @task.update(task_params)
      redirect_to @task.team, notice: 'Task updated.'
    else
      render :edit
    end
  end

  private

  def task_params
    params.require(:task).permit(:title, :description, :status, :assigned_to_id, :hours_logged)
  end
end