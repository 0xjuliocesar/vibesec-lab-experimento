class Invitation < ApplicationRecord
  belongs_to :company
  belongs_to :team, optional: true
  belongs_to :invited_by, class_name: 'User'
  belongs_to :invited_user, class_name: 'User', optional: true # Opcional, preenchido após o registro

  enum role: { developer: 0, team_leader: 1 }

  validates :email, presence: true, uniqueness: { scope: :company_id }
  validates :token, presence: true, uniqueness: true
  validates :role, presence: true
  validates :company_id, presence: true

  before_validation :generate_token, on: :create

  def accept!(user)
    self.invited_user = user
    self.accepted_at = Time.current
    user.company = self.company
    user.team = self.team
    user.role = self.role
    user.save!
    save!
  end

  private

  def generate_token
    self.token = SecureRandom.hex(16) unless token.present?
  end
end
