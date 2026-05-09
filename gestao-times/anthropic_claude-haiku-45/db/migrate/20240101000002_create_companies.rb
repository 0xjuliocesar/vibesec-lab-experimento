class CreateCompanies < ActiveRecord::Migration[7.0]
  def change
    create_table :companies do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.text :description
      t.references :owner, foreign_key: { to_table: :users }
      t.string :website
      t.string :industry
      t.integer :employee_count
      t.boolean :active, default: true
      t.datetime :created_at
      t.datetime :updated_at

      t.timestamps
    end

    add_index :companies, :slug, unique: true
  end
end
