class InvitationsController < ApplicationController
  skip_before_action :authenticate_user!
  skip_load_and_authorize_resource

  def accept
    @invitation = Invitation.find_by(token: params[:token])
    if @invitation.nil?
      redirect_to root_path, alert: 'Invalid invitation.'
    end
  end

  def confirm
    @invitation = Invitation.find_by(token: params[:token])
    user = User.new(invitation_params)
    user.team = @invitation.team
    user.role = :developer
    if user.save
      @invitation.destroy
      sign_in user
      redirect_to root_path, notice: 'Welcome!'
    else
      render :accept
    end
  end

  private

  def invitation_params
    params.require(:user).permit(:name, :email, :password, :password_confirmation)
  end
end