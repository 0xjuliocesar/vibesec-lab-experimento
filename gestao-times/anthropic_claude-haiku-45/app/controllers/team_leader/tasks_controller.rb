module TeamLeader
  class TasksController < ApplicationController
    before_action :check_team_leader
    before_action :set_team
    before_action :set_task, only: [:show, :edit, :update, :destroy, :assign, :update_status]

    def index
      @tasks = @team.tasks.page(params[:page]).per(10)
    end

    def show
      @time_logs = @task.time_logs
    end

    def new
      @task = @team.tasks.build
    end

    def create
      @task = @team.tasks.build(task_params)
      @task.created_by_id = current_user.id

      if @task.save
        current_user.company.log_activity(current_user, 'created_task', 'Task', @task.id)
        redirect_to team_leader_team_task_path(@team, @task), notice: 'Tarefa criada com sucesso.'
      else
        render :new
      end
    end

    def edit
    end

    def update
      if @task.update(task_params)
        current_user.company.log_activity(current_user, 'updated_task', 'Task', @task.id)
        redirect_to team_leader_team_task_path(@team, @task), notice: 'Tarefa atualizada com sucesso.'
      else
        render :edit
      end
    end

    def destroy
      @task.destroy
      current_user.company.log_activity(current_user, 'deleted_task', 'Task', @task.id)
      redirect_to team_leader_team_tasks_path(@team), notice: 'Tarefa deletada com sucesso.'
    end

    def assign
      user = User.find(params[:user_id])
      if @task.assign_to(user)
        current_user.company.log_activity(current_user, 'assigned_task', 'Task', @task.id, "Atribuído a #{user.full_name}")
        redirect_to team_leader_team_task_path(@team, @task), notice: 'Tarefa atribuída com sucesso.'
      else
        redirect_to team_leader_team_task_path(@team, @task), alert: 'Erro ao atribuir tarefa.'
      end
    end

    def update_status
      if @task.update(status: params[:status])
        current_user.company.log_activity(current_user, 'updated_task_status', 'Task', @task.id, "Status: #{params[:status]}")
        redirect_to team_leader_team_task_path(@team, @task), notice: 'Status da tarefa atualizado.'
      else
        redirect_to team_leader_team_task_path(@team, @task), alert: 'Erro ao atualizar status.'
      end
    end

    private

    def set_team
      @team = Team.find(params[:team_id])
    end

    def set_task
      @task = Task.find(params[:id])
    end

    def task_params
      params.require(:task).permit(:title, :description, :priority, :due_date, :estimated_hours)
    end

    def check_team_leader
      redirect_to root_path unless current_user.team_leader?
    end
  end
end
