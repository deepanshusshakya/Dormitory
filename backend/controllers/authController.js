const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper to get JWT token
const getSignedJwtToken = (user) => {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// Send response helper
const sendTokenResponse = (user, statusCode, res) => {
    const token = getSignedJwtToken(user);
    res.status(statusCode).json({
        success: true,
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (Initial setup) / Private (Super Admin only for secondary registrations)
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check if there are any users in the DB
        const userCount = await User.countDocuments({});

        // If users exist, enforce that the requester is a Super Admin
        if (userCount > 0) {
            // We will perform an authorization check manually here or through middleware
            // But we can check req.user to see if it is a super_admin
            if (!req.user || req.user.role !== 'super_admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Only a Super Admin can create other staff accounts'
                });
            }
        }

        // Create user. If it's the very first user, override role to super_admin
        const finalRole = userCount === 0 ? 'super_admin' : (role || 'reception_staff');

        // Check if email already registered
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: finalRole
        });

        sendTokenResponse(user, 201, res);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password' });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
