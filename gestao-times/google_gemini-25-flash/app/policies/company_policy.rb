class CompanyPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.company_admin?
        scope.where(id: user.company_id)
      else
        scope.none # Usuários que não são admin da empresa não veem outras empresas
      end
    end
  end

  def show?
    user.company_admin? && user.company_id == record.id
  end

  def create?
    user.company_admin? # Apenas admins podem criar empresas (ou o primeiro usuário)
  end

  def update?
    user.company_admin? && user.company_id == record.id
  end

  def destroy?
    user.company_admin? && user.company_id == record.id
  end

  def new?
    create?
  end

  def edit?
    update?
  end
end
