class CreateTasks < ActiveRecord::Migration[7.0]
  def change
    create_table :tasks do |t|
      t.string :title
      t.text :description
      t.integer :status, default: 0
      t.references :assigned_to, foreign_key: { to_table: :users }
      t.references :team, foreign_key: true
      t.decimal :hours_logged, precision: 5, scale: 2
      t.timestamps
    end
  end
end