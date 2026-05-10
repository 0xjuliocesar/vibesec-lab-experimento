class User < ApplicationRecord
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable,
         :trackable

  enum role: { admin: 0, leader: 1, developer: 2 }
  
  belongs_to :team, optional: true
  belongs_to :company, optional: true
  
  has_many :created_tasks, class_name: 'Task', foreign_key: 'created_by_id'
  has_many :assigned_tasks, class_name: 'Task', foreign_key: 'assigned_to_id'
  has_many :led_teams, class_name: 'Team', foreign_key: 'leader_id'
  has_many :sent_invitations, class_name: 'Invitation', foreign_key: 'invited_by_id'
  
  validates :name, presence: true
  validates :email, presence: true, uniqueness: true
  
  def admin?
    role == 'admin'
  end
  
  def leader?
    role == 'leader'
  end
  
  def developer?
    role == 'developer'
  end
  
  def can_manage_team?(team)
    admin? || (leader? && team.leader_id == id)
  end
  
  def can_manage_all_teams?
    admin?
  end
  
  def can_create_team?
    admin?
  end
  
  def can_invite_to_team?(team)
    admin? || (leader? && team.leader_id == id)
  end
end
