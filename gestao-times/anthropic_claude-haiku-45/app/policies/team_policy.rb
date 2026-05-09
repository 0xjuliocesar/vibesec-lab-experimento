class TeamPolicy < ApplicationPolicy
  def index?
    user.admin? || user.team_leader?
  end

  def show?
    user.admin? || user.team_leader? || user.team_id == record.id
  end

  def create?
    user.admin?
  end

  def update?
    user.admin? || (user.team_leader? && user.led_teams.include?(record))
  end

  def destroy?
    user.admin?
  end
end
