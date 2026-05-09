class CreateTasks < ActiveRecord::Migration[7.0]
  def change
    create_table :tasks do |t|
      t.string :title, null: false
      t.text :description
      t.references :team, null: false, foreign_key: true
      t.references :assigned_to, foreign_key: { to_table: :users }
      t.references :created_by, null: false, foreign_key: { to_table: :users }
      t.string :status, default: 'pending'
      t.string :priority, default: 'medium'
      t.datetime :due_date
      t.integer :estimated_hours
      t.integer :actual_hours, default: 0
      t.datetime :started_at
      t.datetime :completed_at
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :tasks, [:team_id, :status]
    add_index :tasks, :assigned_to_id
  end
end
