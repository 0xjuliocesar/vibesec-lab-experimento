class CreateTimeLogs < ActiveRecord::Migration[7.0]
  def change
    create_table :time_logs do |t|
      t.references :task, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.integer :hours, null: false
      t.text :description
      t.date :logged_date, null: false
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :time_logs, [:task_id, :user_id]
  end
end
