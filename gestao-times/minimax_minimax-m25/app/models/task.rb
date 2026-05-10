class Task < ApplicationRecord
  belongs_to :team
  belongs_to :assigned_to, class_name: 'User', foreign_key: 'assigned_to_id', optional: true
  belongs_to :created_by, class_name: 'User', foreign_key: 'created_by_id'
  
  enum status: { pending: 0, in_progress: 1, completed: 2, blocked: 3 }
  enum priority: { low: 0, medium: 1, high: 2, urgent: 3 }
  
  validates :title, presence: true
  validates :team_id, presence: true
  validates :created_by_id, presence: true
  
  scope :active, -> { where(active: true) }
  scope :by_status, ->(status) { where(status: status) }
  scope :by_priority, ->(priority) { where(priority: priority) }
  scope :overdue, -> { where('due_date < ?', Date.today).where.not(status: :completed) }
  
  def overdue?
    due_date.present? && due_date < Date.today && !completed?
  end
  
  def status_label
    case status
    when 'pending' then 'Pendente'
    when 'in_progress' then 'Em Andamento'
    when 'completed' then 'Concluída'
    when 'blocked' then 'Bloqueada'
    end
  end
  
  def priority_label
    case priority
    when 'low' then 'Baixa'
    when 'medium' then 'Média'
    when 'high' then 'Alta'
    when 'urgent' then 'Urgente'
    end
  end
end
