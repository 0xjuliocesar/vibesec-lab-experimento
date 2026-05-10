class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable, :confirmable

  enum role: { developer: 0, team_leader: 1, company_admin: 2 }

  belongs_to :company, optional: true
  belongs_to :team, optional: true
  has_many :assigned_tasks, class_name: 'Task', foreign_key: 'assigned_to_id'
  has_many :created_tasks, class_name: 'Task', foreign_key: 'created_by_id'
  has_many :time_entries
  has_one :invitation, foreign_key: 'invited_user_id', dependent: :destroy

  validates :first_name, presence: true
  validates :last_name, presence: true
  validates :role, presence: true

  # Callback para garantir que um usuário recém-registrado sem convite seja um company_admin
  # e crie uma nova empresa para si.
  before_create :assign_company_and_role_if_first_user

  def full_name
    "#{first_name} #{last_name}"
  end

  def company_admin?
    role == 'company_admin'
  end

  def team_leader?
    role == 'team_leader'
  end

  def developer?
    role == 'developer'
  end

  private

  def assign_company_and_role_if_first_user
    # Se não houver convite associado e for o primeiro usuário, torna-o company_admin
    # e cria uma nova empresa para ele.
    if self.invitation.nil? && User.count == 0
      self.role = :company_admin
      company = Company.create!(name: "#{self.first_name}'s Company")
      self.company = company
    elsif self.invitation.present?
      # Se houver convite, os campos company, team e role já devem ter sido preenchidos
      # pelo controlador de convites.
      # No entanto, se por algum motivo não estiverem, podemos usar os do convite.
      self.company ||= self.invitation.company
      self.team ||= self.invitation.team
      self.role ||= self.invitation.role.to_sym
    end
  end
end
