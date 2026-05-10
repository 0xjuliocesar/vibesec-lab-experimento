Rails.application.routes.draw do
  devise_for :users
  
  resources :teams do
    resources :tasks
    resources :members, only: [:index, :create, :destroy]
  end
  
  resources :invitations, only: [:index, :create, :destroy]
  resources :users, only: [:show, :edit, :update] do
    member do
      patch 'update_password'
    end
  end
  
  get 'dashboard', to: 'dashboard#index'
  get 'my_tasks', to: 'tasks#my_tasks'
  
  root 'dashboard#index'
end
