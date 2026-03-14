-- hotel_food_extensions.sql
-- Run this file after your main schema files to add hotel, hotel food, and flight food management tables

-- Hotels table (if not already present)
CREATE TABLE IF NOT EXISTS hotels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    rating DECIMAL(2,1) NOT NULL,
    price_per_night DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    facilities TEXT
);

-- Mapping: airports <-> hotels
CREATE TABLE IF NOT EXISTS airport_hotels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    airport_id INT NOT NULL,
    hotel_id INT NOT NULL,
    FOREIGN KEY (airport_id) REFERENCES airports(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    UNIQUE KEY unique_airport_hotel (airport_id, hotel_id)
);

-- Hotel food menu
CREATE TABLE IF NOT EXISTS hotel_food (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hotel_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    is_vegetarian BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

-- Flight food menu
CREATE TABLE IF NOT EXISTS flight_food (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    is_vegetarian BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE
);

-- Mapping: flights <-> flight food
CREATE TABLE IF NOT EXISTS flight_food_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    flight_id INT NOT NULL,
    food_id INT NOT NULL,
    price_override DECIMAL(10,2),
    is_available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES flight_food(id) ON DELETE CASCADE,
    UNIQUE KEY unique_flight_food (flight_id, food_id)
);
