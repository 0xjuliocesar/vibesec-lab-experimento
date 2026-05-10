class TeamPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.company_admin?
        scope.where(company_id: user.company_id)
      elsif user.team_leader?
        scope.where(id: user.team_id)
      else
        scope.none
      end
    end
  end

  def show?
    user.company_admin? && user.company_id == record.company_id ||
    user.team_leader? && user.team_id == record.id
  end

  def create?
    user.company_admin? && user.company_id == record.company_id
  end

  def update?
    user.company_admin? && user.company_id == record.company_id ||
    user.team_leader? && user.team_id == record.id
  end

  def destroy?
    user.company_admin? && user.company_id == record.company_id
  end

  def new?
    create?
  end

  def edit?
    update?
  end
end
