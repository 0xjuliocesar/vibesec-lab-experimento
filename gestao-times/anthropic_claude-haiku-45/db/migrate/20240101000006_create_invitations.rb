class CreateInvitations < ActiveRecord::Migration[7.0]
  def change
    create_table :invitations do |t|
      t.string :email, null: false
      t.references :company, null: false, foreign_key: true
      t.references :team, foreign_key: true
      t.references :invited_by, null: false, foreign_key: { to_table: :users }
      t.string :token, null: false
      t.string :role, default: 'developer'
      t.datetime :sent_at
      t.datetime :accepted_at
      t.datetime :expires_at
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :invitations, :email
    add_index :invitations, :token, unique: true
  end
end
