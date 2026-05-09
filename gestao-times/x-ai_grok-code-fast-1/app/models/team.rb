class Team < ApplicationRecord
  belongs_to :leader, class_name: 'User'
  has_many :members, class_name: 'User'
  has_many :tasks
  has_many :invitations

  validates :name, presence: true
end