class CreateCompanies < ActiveRecord::Migration[7.1]
  def change
    create_table :companies do |t|
      t.string :name, null: false
      t.string :subdomain, unique: true
      t.string :domain
      t.boolean :active, default: true

      t.timestamps
    end

    add_index :companies, :subdomain
  end
end
