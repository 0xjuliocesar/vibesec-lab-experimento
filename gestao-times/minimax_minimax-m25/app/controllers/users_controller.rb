class UsersController < ApplicationController
  before_action :set_user, only: [:show, :edit, :update]
  
  def show
  end
  
  def edit
  end
  
  def update
    if @user.update(user_params)
      redirect_to @user, notice: 'Perfil atualizado com sucesso!'
    else
      render :edit, status: :unprocessable_entity
    end
  end
  
  def update_password
    @user = current_user
    
    if @user.update_with_password(password_params)
      bypass_sign_in(@user)
      redirect_to @user, notice: 'Senha atualizada com sucesso!'
    else
      render :edit, status: :unprocessable_entity
    end
  end
  
  private
  
  def set_user
    @user = User.find(params[:id])
    
    unless @user == current_user || current_user.admin?
      redirect_to dashboard_path, alert: 'Você não tem permissão para acessar este perfil.'
    end
  end
  
  def user_params
    params.require(:user).permit(:name, :email, :team_id, :role)
  end
  
  def password_params
    params.require(:user).permit(:current_password, :password, :password_confirmation)
  end
end
