const express = require('express');
const router = express.Router();
const {
    getEligibleGuests,
    verifyMealCoupon,
    serveMeal,
    getMealStats
} = require('../controllers/mealController');
const { protect, authorize } = require('../middleware/auth');

// All meal routes are restricted to logged in restaurant staff or admins
router.use(protect);
router.use(authorize('super_admin', 'restaurant_staff'));

router.get('/eligible-guests', getEligibleGuests);
router.post('/verify', verifyMealCoupon);
router.post('/serve', serveMeal);
router.get('/stats', getMealStats);

module.exports = router;
