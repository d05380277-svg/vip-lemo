const db = require('./database');

// Calculate distance using Google Maps Distance Matrix API
async function calculateDistance(origin, destination) {
  const googleApiKey = process.env.GOOGLE_API_KEY;
  
  if (!googleApiKey) {
    throw new Error('Google API key not configured');
  }

  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${googleApiKey}&units=imperial`;
  
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK' && data.rows[0].elements[0].status === 'OK') {
      const element = data.rows[0].elements[0];
      return {
        distance: element.distance.text,
        distanceMiles: Math.ceil(element.distance.value / 1609.34), // Convert meters to miles, round up
        duration: element.duration.text,
        durationMinutes: Math.ceil(element.duration.value / 60)
      };
    } else {
      throw new Error('Unable to calculate distance');
    }
  } catch (error) {
    console.error('Google Maps API error:', error);
    throw error;
  }
}

// Calculate fare based on distance and vehicle type
function calculateFare(vehicle, distanceMiles) {
  let totalFare = vehicle.base_fare;
  
  if (distanceMiles > 1) {
    const additionalMiles = distanceMiles - 1;
    totalFare += additionalMiles * vehicle.per_mile_rate;
  }
  
  return Math.round(totalFare * 100) / 100; // Round to 2 decimal places
}

const express = require('express');
const router = express.Router();

// Get distance and time between two locations
router.post('/calculate-distance', async (req, res) => {
  try {
    const { origin, destination } = req.body;
    
    if (!origin || !destination) {
      return res.status(400).json({ error: 'Origin and destination are required' });
    }
    
    const result = await calculateDistance(origin, destination);
    res.json(result);
  } catch (error) {
    console.error('Distance calculation error:', error);
    res.status(500).json({ error: 'Failed to calculate distance' });
  }
});

// Get available vehicles with pricing for a specific distance
router.post('/get-available-vehicles', async (req, res) => {
  try {
    const { distanceMiles, passengerCount } = req.body;
    
    db.all('SELECT * FROM vehicles WHERE available = 1 ORDER BY capacity_people ASC', (err, vehicles) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      // Filter vehicles that can accommodate the passenger count and calculate fares
      const availableVehicles = vehicles
        .filter(vehicle => vehicle.capacity_people >= passengerCount)
        .map(vehicle => ({
          ...vehicle,
          calculated_fare: distanceMiles ? calculateFare(vehicle, distanceMiles) : vehicle.base_fare,
          distance_miles: distanceMiles || 0
        }));
      
      res.json(availableVehicles);
    });
  } catch (error) {
    console.error('Get vehicles error:', error);
    res.status(500).json({ error: 'Failed to get vehicles' });
  }
});

// Create a new reservation
router.post('/create-reservation', async (req, res) => {
  try {
    const {
      pickup_location,
      dropoff_location,
      pickup_date,
      pickup_time,
      passenger_count,
      distance_miles,
      estimated_time,
      vehicle_id,
      total_price,
      customer_name,
      customer_phone,
      customer_email,
      special_requests
    } = req.body;
    
    const stmt = db.prepare(`
      INSERT INTO reservations 
      (pickup_location, dropoff_location, pickup_date, pickup_time, passenger_count, 
       distance_miles, estimated_time, vehicle_id, total_price, customer_name, 
       customer_phone, customer_email, special_requests)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run([
      pickup_location, dropoff_location, pickup_date, pickup_time, passenger_count,
      distance_miles, estimated_time, vehicle_id, total_price, customer_name,
      customer_phone, customer_email, special_requests
    ], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to create reservation' });
      }
      
      res.json({ 
        success: true, 
        reservation_id: this.lastID,
        message: 'Reservation created successfully'
      });
    });
    
    stmt.finalize();
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ error: 'Failed to create reservation' });
  }
});

// Get all reservations (for admin)
router.get('/reservations', (req, res) => {
  db.all(`
    SELECT r.*, v.name as vehicle_name, v.type as vehicle_type
    FROM reservations r
    LEFT JOIN vehicles v ON r.vehicle_id = v.id
    ORDER BY r.created_at DESC
  `, (err, reservations) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    res.json(reservations);
  });
});

module.exports = router;