class InvitationPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.company_admin?
        scope.where(company_id: user.company_id)
      else
        scope.none
      end
    end
  end

  def create?
    user.company_admin? && user.company_id == record.company_id
  end

  def new?
    create?
  end

  # Ações de aceitar/registrar são públicas, mas o token valida o acesso
  def accept?
    true
  end

  def register?
    true
  end
end
