class CreateActivityLogs < ActiveRecord::Migration[7.0]
  def change
    create_table :activity_logs do |t|
      t.references :user, null: false, foreign_key: true
      t.references :company, null: false, foreign_key: true
      t.string :action, null: false
      t.string :resource_type
      t.integer :resource_id
      t.text :details
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :activity_logs, [:company_id, :created_at]
  end
end
