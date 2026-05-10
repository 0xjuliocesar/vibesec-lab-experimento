class InvitationMailer < ApplicationMailer
  def send_invitation(invitation)
    @invitation = invitation
    @team = invitation.team
    @url = accept_invitation_url(token: invitation.token)
    
    mail(to: invitation.email, subject: 'Você foi convidado para participar de um time!')
  end
end
