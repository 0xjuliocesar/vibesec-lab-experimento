class UserPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.company_admin?
        scope.where(company_id: user.company_id)
      elsif user.team_leader?
        scope.where(team_id: user.team_id)
      elsif user.developer?
        scope.where(id: user.id) # Desenvolvedor só vê o próprio perfil
      else
        scope.none
      end
    end
  end

  def show?
    user.company_admin? && user.company_id == record.company_id ||
    user.team_leader? && user.team_id == record.team_id ||
    user.id == record.id # Usuário pode ver o próprio perfil
  end

  def update?
    user.id == record.id # Usuário pode atualizar o próprio perfil
  end

  def edit?
    update?
  end

  # Ações como create/destroy de usuários são feitas via convite ou admin
  # Não há um 'create' direto de usuário por um formulário comum.
  def create?
    false
  end

  def destroy?
    false
  end
end
