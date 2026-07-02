const express = require('express');
const router = express.Router();
const {
    getRooms,
    getOccupancyStats,
    createRoom,
    updateRoom,
    deleteRoom,
    getAvailableBeds
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

// All room routes are protected
router.use(protect);

router.get('/', getRooms);
router.get('/occupancy', getOccupancyStats);
router.get('/available-beds', getAvailableBeds);

// Modification routes restricted to admin & reception
router.post('/', authorize('super_admin', 'reception_staff'), createRoom);
router.put('/:id', authorize('super_admin', 'reception_staff'), updateRoom);
router.delete('/:id', authorize('super_admin', 'reception_staff'), deleteRoom);

module.exports = router;
