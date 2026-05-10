class TaskPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.company_admin?
        scope.joins(:team).where(teams: { company_id: user.company_id })
      elsif user.team_leader?
        scope.where(team_id: user.team_id)
      elsif user.developer?
        scope.where(assigned_to_id: user.id)
      else
        scope.none
      end
    end
  end

  def show?
    user.company_admin? && user.company_id == record.team.company_id ||
    user.team_leader? && user.team_id == record.team_id ||
    user.developer? && user.id == record.assigned_to_id
  end

  def create?
    user.company_admin? && user.company_id == record.team.company_id ||
    user.team_leader? && user.team_id == record.team_id
  end

  def update?
    user.company_admin? && user.company_id == record.team.company_id ||
    user.team_leader? && user.team_id == record.team_id ||
    user.developer? && user.id == record.assigned_to_id # Desenvolvedor pode atualizar status
  end

  def destroy?
    user.company_admin? && user.company_id == record.team.company_id ||
    user.team_leader? && user.team_id == record.team_id
  end

  def new?
    create?
  end

  def edit?
    update?
  end
end
