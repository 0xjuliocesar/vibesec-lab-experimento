Rails.application.routes.draw do
  devise_for :users, controllers: {
    registrations: 'users/registrations',
    passwords: 'users/passwords'
  }

  root to: 'dashboard#index'

  resources :teams do
    resources :tasks
    member do
      post :invite_member
    end
  end

  resources :tasks, only: [:update]

  get 'profile', to: 'users#profile'
  patch 'profile', to: 'users#update_profile'

  get 'accept_invitation/:token', to: 'invitations#accept', as: :accept_invitation
  post 'accept_invitation/:token', to: 'invitations#confirm'
end