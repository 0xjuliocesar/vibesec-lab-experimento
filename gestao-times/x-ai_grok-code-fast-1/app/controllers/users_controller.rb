class UsersController < ApplicationController
  skip_load_and_authorize_resource

  def profile
    @user = current_user
  end

  def update_profile
    @user = current_user
    if @user.update(user_params)
      redirect_to profile_path, notice: 'Profile updated.'
    else
      render :profile
    end
  end

  private

  def user_params
    params.require(:user).permit(:name, :email, :password, :password_confirmation)
  end
end