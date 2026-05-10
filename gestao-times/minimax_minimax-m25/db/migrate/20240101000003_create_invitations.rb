class CreateInvitations < ActiveRecord::Migration[7.1]
  def change
    create_table :invitations do |t|
      t.string :email, null: false
      t.integer :role, default: 2, null: false
      t.string :token, null: false
      t.integer :status, default: 0, null: false
      t.references :team, foreign_key: true
      t.references :invited_by, foreign_key: { to_table: :users }
      t.datetime :accepted_at
      t.datetime :expires_at

      t.timestamps
    end

    add_index :invitations, :email
    add_index :invitations, :token, unique: true
    add_index :invitations, :team_id
    add_index :invitations, :status
  end
end
