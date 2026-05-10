class Invitation < ApplicationRecord
  belongs_to :team
  belongs_to :invited_by, class_name: 'User'
  
  enum role: { admin: 0, leader: 1, developer: 2 }
  enum status: { pending: 0, accepted: 1, expired: 2 }
  
  validates :email, presence: true
  validates :email, uniqueness: { scope: :team_id }
  validates :token, presence: true, uniqueness: true
  
  before_validation :generate_token, on: :create
  before_validation :set_expiration, on: :create
  
  def generate_token
    self.token ||= SecureRandom.urlsafe_base64(32)
  end
  
  def set_expiration
    self.expires_at ||= 7.days.from_now
  end
  
  def expired?
    expires_at < Time.current
  end
  
  def pending?
    status == 'pending' && !expired?
  end
  
  def accept!
    update(status: 'accepted', accepted_at: Time.current)
  end
  
  def role_label
    case role
    when 'admin' then 'Administrador'
    when 'leader' then 'Líder de Time'
    when 'developer' then 'Desenvolvedor'
    end
  end
end
