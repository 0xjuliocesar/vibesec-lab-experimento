class Team < ApplicationRecord
  belongs_to :company
  belongs_to :leader, class_name: 'User', foreign_key: 'leader_id', optional: true
  has_many :users, dependent: :nullify
  has_many :tasks, dependent: :destroy
  has_many :invitations, dependent: :destroy

  validates :name, presence: true
  validates :company_id, presence: true
  validates :name, uniqueness: { scope: :company_id }

  scope :active, -> { where(active: true) }

  def member_count
    users.count
  end

  def active_tasks
    tasks.where(status: ['pending', 'in_progress'])
  end

  def completed_tasks
    tasks.where(status: 'completed')
  end

  def total_estimated_hours
    tasks.sum(:estimated_hours)
  end

  def total_actual_hours
    tasks.sum(:actual_hours)
  end

  def completion_percentage
    total_tasks = tasks.count
    return 0 if total_tasks.zero?
    (completed_tasks.count.to_f / total_tasks * 100).round(2)
  end
end
