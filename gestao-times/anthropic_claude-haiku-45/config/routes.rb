Rails.application.routes.draw do
  devise_for :users
  
  root 'dashboard#index'

  namespace :admin do
    root 'dashboard#index'
    resources :companies, only: [:show, :edit, :update]
    resources :teams do
      resources :members, only: [:index, :create, :destroy]
    end
    resources :users, only: [:index, :show, :destroy]
  end

  namespace :team_leader do
    root 'dashboard#index'
    resources :teams, only: [:show] do
      resources :tasks do
        member do
          patch :assign
          patch :update_status
        end
      end
      resources :members, only: [:index]
    end
  end

  namespace :developer do
    root 'dashboard#index'
    resources :tasks, only: [:index, :show] do
      member do
        patch :update_status
        post :log_hours
      end
    end
  end

  resources :profile, only: [:show, :edit, :update]
  resources :password_resets, only: [:new, :create, :edit, :update]
  resources :invitations, only: [:show, :update]

  namespace :api do
    namespace :v1 do
      resources :tasks, only: [:index, :show, :update]
      resources :teams, only: [:index, :show]
      resources :users, only: [:show]
    end
  end
end
