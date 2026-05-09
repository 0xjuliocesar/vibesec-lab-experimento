class User < ApplicationRecord
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable

  enum role: { admin: 0, leader: 1, developer: 2 }

  belongs_to :team, optional: true
  has_many :tasks, foreign_key: :assigned_to
  has_many :led_teams, class_name: 'Team', foreign_key: :leader_id
  has_many :sent_invitations, class_name: 'Invitation', foreign_key: :invited_by

  validates :name, presence: true

  def admin?
    role == 'admin'
  end

  def leader?
    role == 'leader'
  end

  def developer?
    role == 'developer'
  end
end