const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load environment variables
dotenv.config();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

// Route Files
const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');
const guestRoutes = require('./routes/guests');
const mealRoutes = require('./routes/meals');
const reportRoutes = require('./routes/reports');
const userRoutes = require('./routes/users');

// Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

// Simple Welcome Route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the DoorMatry Dormitory & Restaurant Management API',
        version: '1.0.0'
    });
});

// Database Seed Function for Super Admin
const seedSuperAdmin = async () => {
    try {
        const adminEmail = 'admin@doormatry.com';
        const existingAdmin = await User.findOne({ email: adminEmail });

        if (!existingAdmin) {
            console.log('No Super Admin found. Seeding default Super Admin...');
            await User.create({
                name: 'Super Admin',
                email: adminEmail,
                password: 'admin123', // Will be hashed automatically by user model save hook
                role: 'super_admin'
            });
            console.log('----------------------------------------------------');
            console.log('Super Admin Seeded Successfully!');
            console.log('Email: admin@doormatry.com');
            console.log('Password: admin123');
            console.log('----------------------------------------------------');
        } else {
            console.log(`Super Admin already exists: ${adminEmail}`);
        }
    } catch (err) {
        console.error('Error seeding Super Admin user:', err.message);
    }
};

// Database Connection and Server Start
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/doormatry';

mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log(`Connected to MongoDB successfully at ${MONGODB_URI.split('@').pop()}`);
        // Run seed
        await seedSuperAdmin();

        app.listen(PORT, () => {
            console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Database connection failed. Express server not started.');
        console.error(err.message);
        process.exit(1);
    });
