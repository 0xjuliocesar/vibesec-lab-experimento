class TimeLog < ApplicationRecord
  belongs_to :task
  belongs_to :user

  validates :task_id, presence: true
  validates :user_id, presence: true
  validates :hours, presence: true, numericality: { greater_than: 0 }
  validates :logged_date, presence: true

  scope :by_user, ->(user_id) { where(user_id: user_id) }
  scope :by_task, ->(task_id) { where(task_id: task_id) }
  scope :by_date_range, ->(start_date, end_date) { where(logged_date: start_date..end_date) }

  after_create :update_task_hours

  def update_task_hours
    task.update(actual_hours: task.time_logs.sum(:hours))
  end
end
