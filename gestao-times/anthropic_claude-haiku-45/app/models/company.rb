class Company < ApplicationRecord
  belongs_to :owner, class_name: 'User', foreign_key: 'owner_id'
  has_many :users, dependent: :destroy
  has_many :teams, dependent: :destroy
  has_many :invitations, dependent: :destroy
  has_many :activity_logs, dependent: :destroy

  validates :name, presence: true, uniqueness: true
  validates :slug, presence: true, uniqueness: true
  validates :owner_id, presence: true

  before_create :generate_slug

  scope :active, -> { where(active: true) }

  def generate_slug
    self.slug = name.parameterize
  end

  def team_count
    teams.count
  end

  def member_count
    users.count
  end

  def admin_users
    users.where(role: 'admin')
  end

  def team_leaders
    users.where(role: 'team_leader')
  end

  def developers
    users.where(role: 'developer')
  end

  def log_activity(user, action, resource_type = nil, resource_id = nil, details = nil)
    activity_logs.create!(
      user_id: user.id,
      action: action,
      resource_type: resource_type,
      resource_id: resource_id,
      details: details
    )
  end
end
