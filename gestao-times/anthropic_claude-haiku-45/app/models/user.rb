class User < ApplicationRecord
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable

  enum role: { admin: 'admin', team_leader: 'team_leader', developer: 'developer' }

  belongs_to :company, optional: true
  belongs_to :team, optional: true
  has_many :created_tasks, class_name: 'Task', foreign_key: 'created_by_id', dependent: :nullify
  has_many :assigned_tasks, class_name: 'Task', foreign_key: 'assigned_to_id', dependent: :nullify
  has_many :time_logs, dependent: :destroy
  has_many :led_teams, class_name: 'Team', foreign_key: 'leader_id', dependent: :nullify
  has_many :invitations_sent, class_name: 'Invitation', foreign_key: 'invited_by_id', dependent: :destroy
  has_many :activity_logs, dependent: :destroy

  validates :email, presence: true, uniqueness: true
  validates :first_name, :last_name, presence: true
  validates :role, presence: true, inclusion: { in: roles.keys }

  scope :active, -> { where(active: true) }
  scope :by_company, ->(company_id) { where(company_id: company_id) }
  scope :by_team, ->(team_id) { where(team_id: team_id) }
  scope :admins, -> { where(role: 'admin') }
  scope :team_leaders, -> { where(role: 'team_leader') }
  scope :developers, -> { where(role: 'developer') }

  def full_name
    "#{first_name} #{last_name}"
  end

  def admin?
    role == 'admin'
  end

  def team_leader?
    role == 'team_leader'
  end

  def developer?
    role == 'developer'
  end

  def send_password_reset_email
    self.reset_password_token = SecureRandom.urlsafe_base64
    self.reset_password_sent_at = Time.current
    save!
    UserMailer.password_reset_email(self).deliver_later
  end

  def send_invitation_email(team_id = nil)
    self.invitation_token = SecureRandom.urlsafe_base64
    self.invitation_sent_at = Time.current
    save!
    UserMailer.invitation_email(self, team_id).deliver_later
  end

  def accept_invitation!
    self.invitation_accepted_at = Time.current
    save!
  end

  def invitation_pending?
    invitation_token.present? && invitation_accepted_at.nil?
  end

  def total_hours_logged
    time_logs.sum(:hours)
  end

  def tasks_in_progress
    assigned_tasks.where(status: 'in_progress')
  end

  def tasks_completed
    assigned_tasks.where(status: 'completed')
  end
end
