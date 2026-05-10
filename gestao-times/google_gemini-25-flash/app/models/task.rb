class Task < ApplicationRecord
  belongs_to :team
  belongs_to :assigned_to, class_name: 'User', foreign_key: 'assigned_to_id'
  belongs_to :created_by, class_name: 'User', foreign_key: 'created_by_id'
  has_many :time_entries, dependent: :destroy

  enum status: { pending: 0, in_progress: 1, completed: 2, blocked: 3 }

  validates :title, presence: true
  validates :description, presence: true
  validates :status, presence: true
  validates :due_date, presence: true

  def total_hours_spent
    time_entries.sum(:hours)
  end
end
