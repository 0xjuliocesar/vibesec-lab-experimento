class CreateInvitations < ActiveRecord::Migration[7.0]
  def change
    create_table :invitations do |t|
      t.string :email
      t.string :token
      t.references :team, foreign_key: true
      t.references :invited_by, foreign_key: { to_table: :users }
      t.timestamps
    end
  end
end