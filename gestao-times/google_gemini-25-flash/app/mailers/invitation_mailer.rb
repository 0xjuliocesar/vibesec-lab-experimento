class InvitationMailer < ApplicationMailer
  def invite_email(invitation)
    @invitation = invitation
    @company = invitation.company
    @invited_by = invitation.invited_by
    @registration_url = accept_invitation_url(token: @invitation.token)

    mail(to: @invitation.email, subject: "Você foi convidado para a empresa #{@company.name}!")
  end
end
