class CreateUsers < ActiveRecord::Migration[7.0]
  def change
    create_table :users do |t|
      t.string :email, null: false
      t.string :encrypted_password, null: false
      t.string :first_name, null: false
      t.string :last_name, null: false
      t.string :role, null: false, default: 'developer'
      t.references :company, foreign_key: true
      t.references :team, foreign_key: true
      t.boolean :active, default: true
      t.datetime :last_sign_in_at
      t.string :reset_password_token
      t.datetime :reset_password_sent_at
      t.string :confirmation_token
      t.datetime :confirmed_at
      t.datetime :invitation_sent_at
      t.datetime :invitation_accepted_at
      t.string :invitation_token
      t.text :bio
      t.string :phone
      t.string :avatar_url

      t.timestamps
    end

    add_index :users, :email, unique: true
    add_index :users, :reset_password_token, unique: true
    add_index :users, :confirmation_token, unique: true
    add_index :users, :invitation_token, unique: true
  end
end
