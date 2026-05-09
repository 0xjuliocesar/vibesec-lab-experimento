class UserPolicy < ApplicationPolicy
  def index?
    user.admin? || user.team_leader?
  end

  def show?
    user.admin? || user.id == record.id
  end

  def create?
    user.admin?
  end

  def update?
    user.admin? || user.id == record.id
  end

  def destroy?
    user.admin? && user.company_id == record.company_id
  end
end
