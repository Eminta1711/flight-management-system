-- Airlines table
CREATE TABLE IF NOT EXISTS airlines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    aircraft_type VARCHAR(50) NOT NULL
);

-- Insert some sample airlines
INSERT INTO airlines (name, aircraft_type) VALUES
('SkyLux Airlines', 'Boeing 777'),
('SkyLux Airlines', 'Boeing 787'),
('SkyLux Airlines', 'Airbus A380'),
('SkyLux Airlines', 'Airbus A350');

-- Flights table
CREATE TABLE IF NOT EXISTS flights (
    id INT AUTO_INCREMENT PRIMARY KEY,
    flight_number VARCHAR(20) NOT NULL,
    airline_id INT NOT NULL,
    start_airport VARCHAR(100) NOT NULL,
    end_airport VARCHAR(100) NOT NULL,
    departure_date DATE NOT NULL,
    departure_time TIME NOT NULL,
    arrival_date DATE NOT NULL,
    arrival_time TIME NOT NULL,
    economy_seats INT NOT NULL,
    business_seats INT NOT NULL,
    first_class_seats INT NOT NULL,
    economy_price DECIMAL(10,2) NOT NULL,
    business_price DECIMAL(10,2) NOT NULL,
    first_class_price DECIMAL(10,2) NOT NULL,
    status ENUM('Active','Scheduled','Delayed','Cancelled') DEFAULT 'Scheduled',
    standby_hotels BOOLEAN DEFAULT FALSE,
    standby_airport VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (airline_id) REFERENCES airlines(id)
);



ALTER TABLE flights 
ADD COLUMN standby_arrival_date DATE DEFAULT NULL AFTER standby_airport,
ADD COLUMN standby_arrival_time TIME DEFAULT NULL AFTER standby_arrival_date,
ADD COLUMN standby_departure_date DATE DEFAULT NULL AFTER standby_arrival_time,
ADD COLUMN standby_departure_time TIME DEFAULT NULL AFTER standby_departure_date;

-- ...existing code...


SHOW TABLES;
DESCRIBE airlines;
DESCRIBE flights;

UPDATE passenger_hotels ph
JOIN passengers p ON ph.passenger_id = p.id
JOIN flights f ON p.flight_id = f.id
SET ph.allowed = f.standby_hotels;

ALTER TABLE flights 
ADD COLUMN connecting_flight_number VARCHAR(20) DEFAULT NULL AFTER standby_departure_time,
ADD COLUMN connecting_airline_id INT DEFAULT NULL AFTER connecting_flight_number,
ADD CONSTRAINT fk_connecting_airline FOREIGN KEY (connecting_airline_id) REFERENCES airlines(id);

-- ...existing code...
-- CREATE VIEW FOR ADMIN DASHBOARD TO SEE ONLY ALLOWED HOTEL BOOKINGS
-- ============================================

CREATE OR REPLACE VIEW v_passenger_hotels AS
SELECT
    ph.id AS passenger_hotel_id,
    p.first_name,
    p.last_name,
    f.flight_number,
    h.name AS hotel_name,
    ph.room_type,
    ph.check_in_date,
    ph.check_out_date,
    ph.nights,
    ph.price_per_night,
    ph.total_price,
    ph.allowed
FROM passenger_hotels ph
JOIN passengers p ON ph.passenger_id = p.id
JOIN flights f ON p.flight_id = f.id
JOIN hotels h ON ph.hotel_id = h.id
WHERE ph.allowed = TRUE
ORDER BY f.flight_number, p.id;

-- ============================================
-- CREATE TRIGGER TO AUTOMATICALLY SET ALLOWED ON INSERT
-- ============================================

CREATE TRIGGER trg_passenger_hotels_before_insert
BEFORE INSERT ON passenger_hotels
FOR EACH ROW
SET NEW.allowed = (SELECT standby_hotels 
                   FROM flights 
                   WHERE id = (SELECT flight_id FROM passengers WHERE id = NEW.passenger_id));

-- ============================================
-- VERIFY
-- ============================================

SHOW TABLES;
DESCRIBE flights;
DESCRIBE passenger_hotels;
SELECT * FROM v_passenger_hotels;