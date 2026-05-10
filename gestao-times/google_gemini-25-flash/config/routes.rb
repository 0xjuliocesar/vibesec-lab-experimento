Rails.application.routes.draw do
  devise_for :users, controllers: {
    registrations: 'users/registrations',
    sessions: 'users/sessions',
    passwords: 'users/passwords'
  }

  # Rotas para aceitar convite e registrar
  get 'invitations/:token/accept', to: 'invitations#accept', as: 'accept_invitation'
  post 'invitations/:token/register', to: 'invitations#register', as: 'register_from_invitation'

  resources :companies do
    resources :teams, except: [:index, :show]
    resources :invitations, only: [:new, :create]
  end

  resources :teams, only: [:show] do
    resources :tasks, except: [:index]
  end

  resources :tasks, only: [] do
    resources :time_entries, except: [:index, :show]
  end

  resources :users, only: [:show, :edit, :update]

  root 'home#index'

  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get 'up' => 'rails/health#show', as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
end
