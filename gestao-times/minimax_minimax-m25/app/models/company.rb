class Company < ApplicationRecord
  has_many :teams, dependent: :nullify
  has_many :users, through: :teams
  
  validates :name, presence: true
  validates :subdomain, uniqueness: true, allow_blank: true
  
  def active_teams
    teams.where(active: true)
  end
  
  def active_users
    users.where(active: true)
  end
end
