class CreateTasks < ActiveRecord::Migration[7.1]
  def change
    create_table :tasks do |t|
      t.string :title, null: false
      t.text :description
      t.integer :status, default: 0, null: false
      t.integer :priority, default: 1, null: false
      t.date :due_date
      t.decimal :hours_worked, precision: 6, scale: 2, default: 0
      t.references :team, null: false, foreign_key: true
      t.references :assigned_to, foreign_key: { to_table: :users }
      t.references :created_by, foreign_key: { to_table: :users }
      t.boolean :active, default: true

      t.timestamps
    end

    add_index :tasks, :team_id
    add_index :tasks, :assigned_to_id
    add_index :tasks, :status
    add_index :tasks, :priority
  end
end
