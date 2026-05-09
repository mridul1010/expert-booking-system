const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  experience: { type: Number, required: true },
  rating: { type: Number, default: 0 },
  // Simple representation of available slots per day (could be improved in a real app)
  // For MVP, we assume experts are available from 9 AM to 5 PM
  // Bookings will block out these times.
}, { timestamps: true });

module.exports = mongoose.model('Expert', expertSchema);
