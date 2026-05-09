class TaskPolicy < ApplicationPolicy
  def index?
    user.present?
  end

  def show?
    user.admin? || user.team_leader? || user.assigned_tasks.include?(record) || user.team_id == record.team_id
  end

  def create?
    user.admin? || (user.team_leader? && user.led_teams.include?(record.team))
  end

  def update?
    user.admin? || (user.team_leader? && user.led_teams.include?(record.team)) || user.id == record.assigned_to_id
  end

  def destroy?
    user.admin? || (user.team_leader? && user.led_teams.include?(record.team))
  end
end
