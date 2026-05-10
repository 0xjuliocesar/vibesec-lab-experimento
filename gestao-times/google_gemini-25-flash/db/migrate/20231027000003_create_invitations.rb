class CreateInvitations < ActiveRecord::Migration[7.1]
  def change
    create_table :invitations do |t|
      t.references :company, null: false, foreign_key: true
      t.references :team, null: true, foreign_key: true # Opcional, pode ser convidado para a empresa sem time específico
      t.references :invited_by, null: false, foreign_key: { to_table: :users }
      t.references :invited_user, null: true, foreign_key: { to_table: :users } # Preenchido após o aceite
      t.string :email, null: false
      t.string :token, null: false, unique: true
      t.integer :role, null: false # 0: developer, 1: team_leader
      t.datetime :accepted_at
      t.datetime :expires_at # Opcional, para convites com validade

      t.timestamps
    end
    add_index :invitations, :token, unique: true
    add_index :invitations, [:email, :company_id], unique: true
  end
end
