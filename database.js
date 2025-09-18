const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database connection
const db = new sqlite3.Database(path.join(__dirname, 'reservations.db'));

// Initialize database tables
function initializeDatabase() {
  // Vehicles table
  db.run(`CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    capacity_people INTEGER NOT NULL,
    capacity_bags INTEGER NOT NULL,
    base_fare REAL NOT NULL,
    per_mile_rate REAL NOT NULL,
    image_url TEXT,
    description TEXT,
    available BOOLEAN DEFAULT 1
  )`, (err) => {
    if (err) {
      console.error('Error creating vehicles table:', err);
      return;
    }
    
    // Insert initial vehicle data after table is created
    insertInitialVehicleData();
  });

  // Reservations table  
  db.run(`CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,
    pickup_date TEXT NOT NULL,
    pickup_time TEXT NOT NULL,
    passenger_count INTEGER NOT NULL,
    distance_miles REAL,
    estimated_time TEXT,
    vehicle_id INTEGER,
    total_price REAL,
    customer_name TEXT,
    customer_phone TEXT,
    customer_email TEXT,
    special_requests TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating reservations table:', err);
    } else {
      console.log('Database tables initialized successfully');
    }
  });
}

function insertInitialVehicleData() {
  // Insert initial vehicle data
  const vehicleData = [
    {
      name: 'Luxury Sedan',
      type: 'sedan',
      capacity_people: 2,
      capacity_bags: 2,
      base_fare: 25.00,
      per_mile_rate: 3.00,
      image_url: '/wp-content/uploads/2025/08/png-clipart-mercedes-benz-e-class-luxury-vehicle-car-2014-mercedes-benz-s-class-black-car-service-jfk-compact-car-sedan.png',
      description: 'Comfortable sedan perfect for business trips and airport transfers'
    },
    {
      name: 'Mid-Size SUV', 
      type: 'mid_suv',
      capacity_people: 4,
      capacity_bags: 4,
      base_fare: 35.00,
      per_mile_rate: 4.00,
      image_url: '/wp-content/uploads/2025/08/fleet-img-2.png',
      description: 'Spacious SUV ideal for small groups and families'
    },
    {
      name: 'Full Size SUV',
      type: 'full_suv', 
      capacity_people: 6,
      capacity_bags: 6,
      base_fare: 40.00,
      per_mile_rate: 5.00,
      image_url: '/wp-content/uploads/2025/08/fleet-img-3.png',
      description: 'Large SUV perfect for group transportation'
    },
    {
      name: 'Sprinter Van',
      type: 'sprinter',
      capacity_people: 12,
      capacity_bags: 10,
      base_fare: 50.00,
      per_mile_rate: 6.00,
      image_url: '/wp-content/uploads/2025/08/fleet-img-4.png',
      description: 'Premium van for large groups and special events'
    }
  ];

  // Check if vehicles already exist
  db.get("SELECT COUNT(*) as count FROM vehicles", (err, row) => {
    if (err) {
      console.error('Error checking vehicles:', err);
      return;
    }
    
    if (row.count === 0) {
      // Insert vehicles
      const stmt = db.prepare(`INSERT INTO vehicles (name, type, capacity_people, capacity_bags, base_fare, per_mile_rate, image_url, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
      
      vehicleData.forEach(vehicle => {
        stmt.run([
          vehicle.name,
          vehicle.type, 
          vehicle.capacity_people,
          vehicle.capacity_bags,
          vehicle.base_fare,
          vehicle.per_mile_rate,
          vehicle.image_url,
          vehicle.description
        ]);
      });
      
      stmt.finalize();
      console.log('Vehicle data inserted successfully');
    }
  });
}

// Initialize database when module is loaded
initializeDatabase();

module.exports = db;