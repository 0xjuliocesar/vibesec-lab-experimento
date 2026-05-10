class Team < ApplicationRecord
  belongs_to :company
  has_many :users, dependent: :nullify # Não deleta o usuário, apenas remove o time
  has_many :tasks, dependent: :destroy

  validates :name, presence: true, uniqueness: { scope: :company_id }
end
