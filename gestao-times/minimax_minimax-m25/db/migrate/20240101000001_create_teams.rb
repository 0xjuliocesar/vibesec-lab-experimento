class CreateTeams < ActiveRecord::Migration[7.1]
  def change
    create_table :teams do |t|
      t.string :name, null: false
      t.text :description
      t.references :company, foreign_key: true
      t.references :leader, foreign_key: { to_table: :users }
      t.boolean :active, default: true

      t.timestamps
    end

    add_index :teams, :name
    add_index :teams, :company_id
  end
end
