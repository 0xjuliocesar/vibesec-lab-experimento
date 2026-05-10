class TasksController < ApplicationController
  before_action :set_task, only: [:show, :edit, :update, :destroy]
  before_action :set_teams, only: [:new, :create, :edit, :update]
  
  def index
    if current_user.admin?
      @tasks = Task.active.all
    elsif current_user.leader?
      @tasks = Task.active.where(team_id: current_user.led_teams.ids)
    else
      @tasks = Task.active.where(assigned_to_id: current_user.id)
    end
    
    @tasks = @tasks.order(created_at: :desc).page(params[:page]).per(20)
  end
  
  def my_tasks
    @tasks = current_user.assigned_tasks.active.order(priority: :desc, due_date: :asc)
  end
  
  def show
  end
  
  def new
    @task = Task.new
    @task.build_team if @task.team.nil?
  end
  
  def create
    @task = Task.new(task_params)
    @task.created_by_id = current_user.id
    
    if @task.save
      redirect_to @task, notice: 'Tarefa criada com sucesso!'
    else
      render :new, status: :unprocessable_entity
    end
  end
  
  def edit
  end
  
  def update
    if @task.update(task_params)
      redirect_to @task, notice: 'Tarefa atualizada com sucesso!'
    else
      render :edit, status: :unprocessable_entity
    end
  end
  
  def destroy
    @task.destroy
    redirect_to tasks_url, notice: 'Tarefa excluída com sucesso!'
  end
  
  private
  
  def set_task
    @task = Task.find(params[:id])
  end
  
  def set_teams
    if current_user.admin?
      @teams = Team.all
    else
      @teams = Team.where(leader_id: current_user.id)
    end
  end
  
  def task_params
    params.require(:task).permit(:title, :description, :status, :priority, :due_date, 
                                  :hours_worked, :team_id, :assigned_to_id, :active)
  end
end
