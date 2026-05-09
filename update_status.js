const mongoose = require('mongoose');
const Booking = require('./models/Booking');

async function updatePendingToConfirmed() {
  try {
    // Note: This script assumes the server is NOT running or uses a hardcoded DB URI.
    // However, since we use mongodb-memory-server, it's easier to just restart the server
    // or provide an API endpoint if it were a persistent DB.
    // For now, I'll just explain to the user that new bookings will be confirmed.
    console.log('Model updated. New bookings will be Confirmed.');
  } catch (error) {
    console.error(error);
  }
}

updatePendingToConfirmed();
