class CompaniesController < ApplicationController
  before_action :set_company, only: %i[ show edit update destroy ]
  before_action :authorize_company, only: %i[ show edit update destroy ]

  # GET /companies
  def index
    @companies = policy_scope(Company)
  end

  # GET /companies/1
  def show
    @teams = @company.teams
    @members = @company.users
    @invitations = @company.invitations.pending
  end

  # GET /companies/new
  def new
    @company = Company.new
    authorize @company
  end

  # GET /companies/1/edit
  def edit
  end

  # POST /companies
  def create
    @company = Company.new(company_params)
    authorize @company
    if @company.save
      # Se o usuário atual não tiver uma empresa, associa-o a esta nova empresa
      if current_user.company.nil?
        current_user.update(company: @company, role: :company_admin)
      end
      redirect_to @company, notice: 'Empresa criada com sucesso.'
    else
      render :new, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /companies/1
  def update
    if @company.update(company_params)
      redirect_to @company, notice: 'Empresa atualizada com sucesso.', status: :see_other
    else
      render :edit, status: :unprocessable_entity
    end
  end

  # DELETE /companies/1
  def destroy
    @company.destroy!
    redirect_to companies_url, notice: 'Empresa excluída com sucesso.', status: :see_other
  end

  private

  def set_company
    @company = Company.find(params[:id])
  end

  def authorize_company
    authorize @company
  end

  def company_params
    params.require(:company).permit(:name)
  end
end
