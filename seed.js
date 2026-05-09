const mongoose = require('mongoose');
const Expert = require('./models/Expert');
const Booking = require('./models/Booking');

mongoose.connect('mongodb://127.0.0.1:27017/expert_booking')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Error connecting to MongoDB:', err));

const seedData = async () => {
  try {
    await Expert.deleteMany({});
    await Booking.deleteMany({});

    const experts = [
      { name: 'Dr. Alice Smith', category: 'Medical', experience: 10, rating: 4.8 },
      { name: 'Bob Johnson', category: 'Finance', experience: 15, rating: 4.9 },
      { name: 'Carol Williams', category: 'Technology', experience: 8, rating: 4.5 },
      { name: 'David Brown', category: 'Legal', experience: 20, rating: 4.7 },
      { name: 'Eve Davis', category: 'Fitness', experience: 5, rating: 4.6 },
    ];

    await Expert.insertMany(experts);
    console.log('Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
