module Developer
  class TasksController < ApplicationController
    before_action :check_developer
    before_action :set_task, only: [:show, :update_status, :log_hours]

    def index
      @tasks = current_user.assigned_tasks.page(params[:page]).per(10)
    end

    def show
      @time_logs = @task.time_logs
    end

    def update_status
      if @task.update(status: params[:status])
        current_user.company.log_activity(current_user, 'updated_task_status', 'Task', @task.id, "Status: #{params[:status]}")
        redirect_to developer_task_path(@task), notice: 'Status da tarefa atualizado.'
      else
        redirect_to developer_task_path(@task), alert: 'Erro ao atualizar status.'
      end
    end

    def log_hours
      time_log = @task.time_logs.build(time_log_params)
      time_log.user_id = current_user.id

      if time_log.save
        current_user.company.log_activity(current_user, 'logged_hours', 'TimeLog', time_log.id, "#{time_log.hours} horas")
        redirect_to developer_task_path(@task), notice: 'Horas registradas com sucesso.'
      else
        redirect_to developer_task_path(@task), alert: 'Erro ao registrar horas.'
      end
    end

    private

    def set_task
      @task = Task.find(params[:id])
    end

    def time_log_params
      params.require(:time_log).permit(:hours, :description, :logged_date)
    end

    def check_developer
      redirect_to root_path unless current_user.developer?
    end
  end
end
