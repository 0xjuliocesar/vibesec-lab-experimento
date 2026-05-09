class CreateTeams < ActiveRecord::Migration[7.0]
  def change
    create_table :teams do |t|
      t.string :name, null: false
      t.text :description
      t.references :company, null: false, foreign_key: true
      t.references :leader, foreign_key: { to_table: :users }
      t.boolean :active, default: true
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :teams, [:company_id, :name], unique: true
  end
end
