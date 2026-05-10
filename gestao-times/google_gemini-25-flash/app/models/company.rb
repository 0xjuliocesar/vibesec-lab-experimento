class Company < ApplicationRecord
  has_many :users, dependent: :destroy
  has_many :teams, dependent: :destroy
  has_many :invitations, dependent: :destroy

  validates :name, presence: true, uniqueness: true
end
