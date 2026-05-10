class TeamsController < ApplicationController
  before_action :set_company
  before_action :set_team, only: %i[ show edit update destroy ]
  before_action :authorize_team, only: %i[ show edit update destroy ]

  # GET /companies/:company_id/teams/new
  def new
    @team = @company.teams.build
    authorize @team
  end

  # GET /companies/:company_id/teams/1/edit
  def edit
  end

  # POST /companies/:company_id/teams
  def create
    @team = @company.teams.build(team_params)
    authorize @team
    if @team.save
      redirect_to company_path(@company), notice: 'Time criado com sucesso.'
    else
      render :new, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /companies/:company_id/teams/1
  def update
    if @team.update(team_params)
      redirect_to company_path(@company), notice: 'Time atualizado com sucesso.', status: :see_other
    else
      render :edit, status: :unprocessable_entity
    end
  end

  # DELETE /companies/:company_id/teams/1
  def destroy
    @team.destroy!
    redirect_to company_path(@company), notice: 'Time excluído com sucesso.', status: :see_other
  end

  private

  def set_company
    @company = Company.find(params[:company_id])
  end

  def set_team
    @team = @company.teams.find(params[:id])
  end

  def authorize_team
    authorize @team
  end

  def team_params
    params.require(:team).permit(:name)
  end
end
