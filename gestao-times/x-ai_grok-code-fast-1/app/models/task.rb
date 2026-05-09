class Task < ApplicationRecord
  belongs_to :team
  belongs_to :assigned_to, class_name: 'User'

  enum status: { pending: 0, in_progress: 1, completed: 2 }

  validates :title, presence: true
end