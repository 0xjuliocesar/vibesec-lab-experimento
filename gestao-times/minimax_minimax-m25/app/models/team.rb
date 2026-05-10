class Team < ApplicationRecord
  belongs_to :company, optional: true
  belongs_to :leader, class_name: 'User', foreign_key: 'leader_id', optional: true
  
  has_many :members, class_name: 'User', foreign_key: 'team_id'
  has_many :tasks, dependent: :destroy
  has_many :invitations, dependent: :destroy
  
  validates :name, presence: true
  validates :name, uniqueness: { scope: :company_id }
  
  def active_members
    members.where(active: true)
  end
  
  def pending_tasks
    tasks.where.not(status: :completed)
  end
  
  def completed_tasks
    tasks.where(status: :completed)
  end
  
  def progress_percentage
    return 0 if tasks.empty?
    (completed_tasks.count.to_f / tasks.count * 100).round
  end
end
