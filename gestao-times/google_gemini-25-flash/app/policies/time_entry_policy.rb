class TimeEntryPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.company_admin?
        scope.joins(task: :team).where(tasks: { teams: { company_id: user.company_id } })
      elsif user.team_leader?
        scope.joins(:task).where(tasks: { team_id: user.team_id })
      elsif user.developer?
        scope.where(user_id: user.id)
      else
        scope.none
      end
    end
  end

  def show?
    user.company_admin? && user.company_id == record.task.team.company_id ||
    user.team_leader? && user.team_id == record.task.team_id ||
    user.developer? && user.id == record.user_id
  end

  def create?
    user.developer? && user.id == record.user_id && user.id == record.task.assigned_to_id
  end

  def update?
    user.developer? && user.id == record.user_id
  end

  def destroy?
    user.developer? && user.id == record.user_id
  end

  def new?
    create?
  end

  def edit?
    update?
  end
end
