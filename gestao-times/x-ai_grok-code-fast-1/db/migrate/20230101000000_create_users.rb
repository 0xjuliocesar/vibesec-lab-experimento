class CreateUsers < ActiveRecord::Migration[7.0]
  def change
    create_table :users do |t|
      t.string :name
      t.string :email, null: false, default: ''
      t.integer :role, default: 2
      t.references :team, foreign_key: true
      t.timestamps
    end
    add_index :users, :email, unique: true
  end
end