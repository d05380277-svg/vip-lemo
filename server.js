const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const db = require('./database');
const apiRoutes = require('./api');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Disable caching for development
app.use((req, res, next) => {
  res.set({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });
  next();
});

// API routes
app.use('/api', apiRoutes);

// Serve static files from current directory
app.use(express.static('.', {
  index: ['index.html'],
  extensions: ['html']
}));

// Handle WordPress-style permalinks (optional fallback)
app.get('*', (req, res) => {
  // Try to find an index.html in the requested directory
  const requestedPath = path.join(__dirname, req.path, 'index.html');
  res.sendFile(requestedPath, (err) => {
    if (err) {
      // If no index.html found, send the main index.html
      res.sendFile(path.join(__dirname, 'index.html'));
    }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Static WordPress site running on http://0.0.0.0:${PORT}`);
});