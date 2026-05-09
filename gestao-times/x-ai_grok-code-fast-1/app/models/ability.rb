class Ability
  include CanCan::Ability

  def initialize(user)
    user ||= User.new

    if user.admin?
      can :manage, :all
    elsif user.leader?
      can :read, Team, leader_id: user.id
      can :manage, Task, team: { leader_id: user.id }
      can :invite_member, Team, leader_id: user.id
    else
      can :read, Task, assigned_to: user
      can :update, Task, assigned_to: user
    end
  end
end