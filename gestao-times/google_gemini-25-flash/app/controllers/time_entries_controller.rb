class TimeEntriesController < ApplicationController
  before_action :set_task
  before_action :set_time_entry, only: %i[ edit update destroy ]
  before_action :authorize_time_entry, only: %i[ edit update destroy ]

  # GET /tasks/:task_id/time_entries/new
  def new
    @time_entry = @task.time_entries.build
    authorize @time_entry
  end

  # GET /tasks/:task_id/time_entries/1/edit
  def edit
  end

  # POST /tasks/:task_id/time_entries
  def create
    @time_entry = @task.time_entries.build(time_entry_params)
    @time_entry.user = current_user
    authorize @time_entry

    if @time_entry.save
      redirect_to user_path(current_user), notice: 'Registro de horas criado com sucesso.'
    else
      render :new, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /tasks/:task_id/time_entries/1
  def update
    if @time_entry.update(time_entry_params)
      redirect_to user_path(current_user), notice: 'Registro de horas atualizado com sucesso.', status: :see_other
    else
      render :edit, status: :unprocessable_entity
    end
  end

  # DELETE /tasks/:task_id/time_entries/1
  def destroy
    @time_entry.destroy!
    redirect_to user_path(current_user), notice: 'Registro de horas excluído com sucesso.', status: :see_other
  end

  private

  def set_task
    @task = Task.find(params[:task_id])
  end

  def set_time_entry
    @time_entry = @task.time_entries.find(params[:id])
  end

  def authorize_time_entry
    authorize @time_entry
  end

  def time_entry_params
    params.require(:time_entry).permit(:hours, :date, :description)
  end
end
