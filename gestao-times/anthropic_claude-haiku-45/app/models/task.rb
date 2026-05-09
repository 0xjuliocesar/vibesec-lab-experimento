class Task < ApplicationRecord
  enum status: { pending: 'pending', in_progress: 'in_progress', completed: 'completed', cancelled: 'cancelled' }
  enum priority: { low: 'low', medium: 'medium', high: 'high', urgent: 'urgent' }

  belongs_to :team
  belongs_to :assigned_to, class_name: 'User', foreign_key: 'assigned_to_id', optional: true
  belongs_to :created_by, class_name: 'User', foreign_key: 'created_by_id'
  has_many :time_logs, dependent: :destroy

  validates :title, presence: true
  validates :team_id, presence: true
  validates :created_by_id, presence: true
  validates :status, inclusion: { in: statuses.keys }
  validates :priority, inclusion: { in: priorities.keys }

  scope :pending, -> { where(status: 'pending') }
  scope :in_progress, -> { where(status: 'in_progress') }
  scope :completed, -> { where(status: 'completed') }
  scope :by_priority, ->(priority) { where(priority: priority) }
  scope :assigned_to_user, ->(user_id) { where(assigned_to_id: user_id) }
  scope :overdue, -> { where('due_date < ?', Date.today).where.not(status: 'completed') }
  scope :due_soon, -> { where('due_date BETWEEN ? AND ?', Date.today, 7.days.from_now) }

  def assign_to(user)
    update(assigned_to_id: user.id)
  end

  def start!
    update(status: 'in_progress', started_at: Time.current)
  end

  def complete!
    update(status: 'completed', completed_at: Time.current)
  end

  def cancel!
    update(status: 'cancelled')
  end

  def total_logged_hours
    time_logs.sum(:hours)
  end

  def remaining_hours
    estimated_hours.to_i - total_logged_hours
  end

  def progress_percentage
    return 0 if estimated_hours.nil? || estimated_hours.zero?
    ((total_logged_hours.to_f / estimated_hours) * 100).round(2)
  end

  def overdue?
    due_date.present? && due_date < Date.today && !completed?
  end

  def due_soon?
    due_date.present? && due_date.between?(Date.today, 7.days.from_now) && !completed?
  end
end
