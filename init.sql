CREATE DATABASE IF NOT EXISTS ecotrack_db;
USE ecotrack_db;

CREATE TABLE IF NOT EXISTS food_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    carbon_value FLOAT NOT NULL,
    impact_label VARCHAR(50),
    image_url VARCHAR(500)
);

-- Hapus data lama (jika ada)
TRUNCATE TABLE food_items;

-- Masukkan data baru lengkap dengan URL Gambar
INSERT INTO food_items (name, category, carbon_value, impact_label, image_url) VALUES 
('Beef', 'Meat', 15.2, 'High Impact', 'https://www.flaticon.com/free-icon/beef_3143643?term=beef&page=1&position=1&origin=search&related_id=3143643'),
('Chicken', 'Meat', 5.4, 'Medium', 'https://www.flaticon.com/free-icon/chicken-leg_821023?term=chicken&page=1&position=10&origin=search&related_id=821023'),
('Lentils', 'Veg', 0.9, 'Low Impact', 'https://www.flaticon.com/free-icon/lentil_7517027?term=lentils&page=1&position=8&origin=search&related_id=7517027'),
('Oats', 'Veg', 1.1, 'Low Impact', 'https://www.flaticon.com/free-icon/oats_11905339?term=oats&page=1&position=2&origin=search&related_id=11905339');

CREATE TABLE IF NOT EXISTS user_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    total_carbon FLOAT NOT NULL,
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS energy_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    saved_value FLOAT NOT NULL,
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO energy_logs (saved_value, notes) VALUES (15.5, 'Test data awal');

INSERT INTO food_items (name, category, carbon_value, impact_label) VALUES 
('Beef', 'Meat', 15.2, 'High Impact'),
('Chicken', 'Meat', 5.4, 'Medium'),
('Lentils', 'Veg', 0.9, 'Low Impact'),
('Oats', 'Veg', 1.1, 'Low Impact');

-- Tambahkan kolom untuk kategori (Food, Transit, Energy)
ALTER TABLE user_logs ADD COLUMN type VARCHAR(50) AFTER id;

-- Tambahkan kolom untuk deskripsi (Contoh: "15 miles • Bus")
ALTER TABLE user_logs ADD COLUMN title VARCHAR(100) AFTER type;