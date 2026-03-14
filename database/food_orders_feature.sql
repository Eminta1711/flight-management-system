-- NEW FEATURE SQL CHANGES (RUN MANUALLY)
-- Minimal schema for food_orders table
CREATE TABLE food_orders (
	id INT PRIMARY KEY AUTO_INCREMENT,
	flight_id INT NOT NULL,
	passenger_id INT NOT NULL,
	food_id INT NOT NULL,
	food_name VARCHAR(100),
	quantity INT DEFAULT 1,
	unit_price DECIMAL(10,2),
	total_price DECIMAL(10,2),
	assigned_by VARCHAR(20) DEFAULT 'passenger',
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

