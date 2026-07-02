const Guest = require('../models/Guest');
const MealLog = require('../models/MealLog');

// Helper to get formatted local date (YYYY-MM-DD)
const getLocalDateString = (dateObj) => {
    const d = dateObj ? new Date(dateObj) : new Date();

    // Use local time fields
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const date = String(d.getDate()).padStart(2, '0');

    return `${year}-${month}-${date}`;
};

// @desc    Get today's eligible guests (active guests with meal preferences)
// @route   GET /api/meals/eligible-guests
// @access  Private (Restaurant & Admins)
exports.getEligibleGuests = async (req, res) => {
    try {
        const todayStr = getLocalDateString();

        // Active guests
        const activeGuests = await Guest.find({ status: 'Active' })
            .populate({
                path: 'bed',
                populate: { path: 'room', select: 'roomNumber category' }
            });

        // Check meal logs for each guest for today
        const enrichedGuests = await Promise.all(
            activeGuests.map(async (guest) => {
                const logs = await MealLog.find({
                    guest: guest._id,
                    servedDate: todayStr
                });

                const claimedMeals = {
                    Breakfast: logs.some(log => log.mealType === 'Breakfast'),
                    Lunch: logs.some(log => log.mealType === 'Lunch'),
                    Dinner: logs.some(log => log.mealType === 'Dinner')
                };

                return {
                    _id: guest._id,
                    fullName: guest.fullName,
                    mobileNumber: guest.mobileNumber,
                    gender: guest.gender,
                    bed: guest.bed,
                    couponCode: guest.couponCode,
                    mealPreference: guest.mealPreference,
                    checkInDateTime: guest.checkInDateTime,
                    expectedCheckOutDateTime: guest.expectedCheckOutDateTime,
                    claimedMeals
                };
            })
        );

        res.status(200).json({
            success: true,
            count: enrichedGuests.length,
            data: enrichedGuests
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Verify meal coupon QR eligibility
// @route   POST /api/meals/verify
// @access  Private (Restaurant & Admins)
exports.verifyMealCoupon = async (req, res) => {
    try {
        const { couponCode, mealType } = req.body;

        if (!couponCode || !mealType) {
            return res.status(400).json({ success: false, message: 'Please provide coupon code and meal type' });
        }

        if (!['Breakfast', 'Lunch', 'Dinner'].includes(mealType)) {
            return res.status(400).json({ success: false, message: 'Invalid meal type. Must be Breakfast, Lunch, or Dinner' });
        }

        // Find active guest with coupon
        const guest = await Guest.findOne({ couponCode }).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        });

        if (!guest) {
            return res.status(404).json({ success: false, message: 'Invalid coupon code or guest not found' });
        }

        // 1. Check if Guest is checked out
        if (guest.status === 'CheckedOut') {
            return res.status(400).json({
                success: false,
                message: 'This coupon is inactive because the guest has checked out.'
            });
        }

        // 2. Check if Guest has selected this meal type in their preferences
        const isPreferred = guest.mealPreference[mealType.toLowerCase()];
        if (!isPreferred) {
            return res.status(400).json({
                success: false,
                message: `Guest did not select ${mealType} in their meal preferences.`
            });
        }

        // 3. Check if guest has already claimed the meal today
        const todayStr = getLocalDateString();
        const existingLog = await MealLog.findOne({
            guest: guest._id,
            mealType,
            servedDate: todayStr
        });

        if (existingLog) {
            return res.status(400).json({
                success: false,
                message: `Duplicate Meal scan! ${mealType} has already been served to ${guest.fullName} today at ${new Date(existingLog.timestamp).toLocaleTimeString()}.`
            });
        }

        res.status(200).json({
            success: true,
            eligible: true,
            message: 'Meal coupon is valid.',
            guest
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Mark meal as served
// @route   POST /api/meals/serve
// @access  Private (Restaurant & Admins)
exports.serveMeal = async (req, res) => {
    try {
        const { couponCode, mealType } = req.body;

        if (!couponCode || !mealType) {
            return res.status(400).json({ success: false, message: 'Please provide coupon code and meal type' });
        }

        // Find active guest
        const guest = await Guest.findOne({ couponCode, status: 'Active' });
        if (!guest) {
            return res.status(404).json({ success: false, message: 'Active guest not found for this coupon code' });
        }

        // Verify preference
        if (!guest.mealPreference[mealType.toLowerCase()]) {
            return res.status(400).json({
                success: false,
                message: `Guest is not registered for ${mealType}`
            });
        }

        // Verify duplicate today
        const todayStr = getLocalDateString();
        const existingLog = await MealLog.findOne({
            guest: guest._id,
            mealType,
            servedDate: todayStr
        });

        if (existingLog) {
            return res.status(400).json({
                success: false,
                message: `Meal already served for ${mealType} today.`
            });
        }

        // Record meal served
        const mealLog = await MealLog.create({
            guest: guest._id,
            mealType,
            servedDate: todayStr,
            servedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: `${mealType} served successfully.`,
            data: mealLog
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get Meal daily statistics
// @route   GET /api/meals/stats
// @access  Private (Restaurant & Admins)
exports.getMealStats = async (req, res) => {
    try {
        const todayStr = getLocalDateString();

        // Query meal counts served today
        const breakfastToday = await MealLog.countDocuments({ mealType: 'Breakfast', servedDate: todayStr });
        const lunchToday = await MealLog.countDocuments({ mealType: 'Lunch', servedDate: todayStr });
        const dinnerToday = await MealLog.countDocuments({ mealType: 'Dinner', servedDate: todayStr });

        // Active occupancy stats that have meal preferences
        const eligibleBreakfast = await Guest.countDocuments({ status: 'Active', 'mealPreference.breakfast': true });
        const eligibleLunch = await Guest.countDocuments({ status: 'Active', 'mealPreference.lunch': true });
        const eligibleDinner = await Guest.countDocuments({ status: 'Active', 'mealPreference.dinner': true });

        res.status(200).json({
            success: true,
            stats: {
                todayDate: todayStr,
                served: {
                    Breakfast: breakfastToday,
                    Lunch: lunchToday,
                    Dinner: dinnerToday
                },
                eligible: {
                    Breakfast: eligibleBreakfast,
                    Lunch: eligibleLunch,
                    Dinner: eligibleDinner
                }
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
