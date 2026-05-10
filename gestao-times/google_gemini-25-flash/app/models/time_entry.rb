class TimeEntry < ApplicationRecord
  belongs_to :user
  belongs_to :task

  validates :hours, presence: true, numericality: { greater_than: 0 }
  validates :date, presence: true
  validates :description, presence: true
end
