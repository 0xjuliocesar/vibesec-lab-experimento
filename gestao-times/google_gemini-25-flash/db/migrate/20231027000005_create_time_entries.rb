class CreateTimeEntries < ActiveRecord::Migration[7.1]
  def change
    create_table :time_entries do |t|
      t.references :user, null: false, foreign_key: true
      t.references :task, null: false, foreign_key: true
      t.float :hours, null: false
      t.date :date, null: false
      t.text :description

      t.timestamps
    end
  end
end
