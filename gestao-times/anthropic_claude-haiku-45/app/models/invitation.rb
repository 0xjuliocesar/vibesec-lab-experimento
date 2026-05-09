class Invitation < ApplicationRecord
  belongs_to :company
  belongs_to :team, optional: true
  belongs_to :invited_by, class_name: 'User', foreign_key: 'invited_by_id'

  validates :email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :company_id, presence: true
  validates :invited_by_id, presence: true
  validates :token, presence: true, uniqueness: true
  validates :role, inclusion: { in: %w[admin team_leader developer] }

  before_create :generate_token
  before_create :set_expiration

  scope :pending, -> { where(accepted_at: nil).where('expires_at > ?', Time.current) }
  scope :accepted, -> { where.not(accepted_at: nil) }
  scope :expired, -> { where('expires_at <= ?', Time.current) }

  def generate_token
    self.token = SecureRandom.urlsafe_base64(32)
  end

  def set_expiration
    self.expires_at = 7.days.from_now
  end

  def accept!(password)
    return false if expired?

    user = User.create!(
      email: email,
      password: password,
      password_confirmation: password,
      first_name: email.split('@').first,
      last_name: 'User',
      company_id: company_id,
      team_id: team_id,
      role: role,
      active: true
    )

    update(accepted_at: Time.current)
    user
  end

  def expired?
    expires_at.present? && expires_at <= Time.current
  end

  def pending?
    accepted_at.nil? && !expired?
  end
end
