module ApplicationHelper
  def task_status_color(status)
    case status
    when 'pending' then 'secondary'
    when 'in_progress' then 'info'
    when 'completed' then 'success'
    when 'blocked' then 'danger'
    else 'secondary'
    end
  end
  
  def priority_color(priority)
    case priority
    when 'low' then 'secondary'
    when 'medium' then 'warning'
    when 'high' then 'danger'
    when 'urgent' then 'dark'
    else 'secondary'
    end
  end
  
  def role_color(role)
    case role
    when 'admin' then 'danger'
    when 'leader' then 'success'
    when 'developer' then 'info'
    else 'secondary'
    end
  end
  
  def invitation_status_color(status)
    case status
    when 'pending' then 'warning'
    when 'accepted' then 'success'
    when 'expired' then 'secondary'
    else 'secondary'
    end
  end
end
