# VIP Limo Static Website

## Overview
This is a static WordPress site export for a VIP limousine service company. The project has been imported from a WordPress export and converted to run as a static website using Node.js and Express.js server.

## Project Structure
- **index.html**: Main homepage
- **server.js**: Express.js static file server
- **package.json**: Node.js dependencies and scripts
- **wp-content/**: WordPress assets (themes, plugins, uploads)
- **wp-includes/**: WordPress core assets (blocks, styles)
- Various page directories (about-us/, contact-us/, fleets/, etc.)

## Recent Changes
- **2025-09-18**: Initial setup completed
  - Created Express.js server to serve static files
  - Configured workflow to run on port 5000
  - Set up deployment configuration for autoscale
  - Added proper caching headers for development

## Technical Setup
- **Frontend**: Static HTML/CSS/JS (WordPress export)
- **Backend**: Node.js with Express.js serving static files  
- **Port**: 5000 (configured for Replit environment)
- **Deployment**: Autoscale configuration for production

## Key Features
- Professional VIP limousine service website
- Responsive design with Elementor-based layouts
- Image galleries and service pages
- Contact forms and booking functionality (static)
- Multiple service pages (fleets, locations, etc.)

## Known Issues
- Some WordPress JavaScript plugins show console errors (expected for static export)
- Dynamic WordPress features are not functional in static environment
- Contact forms may need backend integration for functionality

## User Preferences
- Clean, professional design maintained
- Fast loading with cache control headers
- Mobile-responsive layout preserved