CREATE DATABASE IF NOT EXISTS ecotrack_db;
USE ecotrack_db;

CREATE TABLE IF NOT EXISTS food_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    carbon_value FLOAT NOT NULL,
    impact_label VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS user_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    total_carbon FLOAT NOT NULL,
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Masukkan data awal (Mock Data) untuk ditampilkan di aplikasi
INSERT INTO food_items (name, category, carbon_value, impact_label) VALUES 
('Beef', 'Meat', 15.2, 'High Impact'),
('Chicken', 'Meat', 5.4, 'Medium'),
('Lentils', 'Veg', 0.9, 'Low Impact'),
('Oats', 'Veg', 1.1, 'Low Impact');