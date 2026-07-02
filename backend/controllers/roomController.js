const Room = require('../models/Room');
const Bed = require('../models/Bed');

// @desc    Get all rooms and populated beds
// @route   GET /api/rooms
// @access  Private (Admins & Reception)
exports.getRooms = async (req, res) => {
    try {
        const rooms = await Room.find().populate({
            path: 'beds',
            populate: {
                path: 'currentGuest',
                select: 'fullName mobileNumber checkInDateTime expectedCheckOutDateTime status'
            }
        });

        res.status(200).json({
            success: true,
            count: rooms.length,
            data: rooms
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get room occupancy / status stats
// @route   GET /api/rooms/occupancy
// @access  Private (Admins & Reception)
exports.getOccupancyStats = async (req, res) => {
    try {
        const totalBeds = await Bed.countDocuments({});
        const occupiedBeds = await Bed.countDocuments({ isOccupied: true });
        const availableBeds = totalBeds - occupiedBeds;
        const occupancyRate = totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(1) : 0;

        res.status(200).json({
            success: true,
            stats: {
                totalBeds,
                occupiedBeds,
                availableBeds,
                occupancyRate: parseFloat(occupancyRate)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Create a room (and automatically generate beds)
// @route   POST /api/rooms
// @access  Private (Super Admin & Reception Staff)
exports.createRoom = async (req, res) => {
    try {
        const { roomNumber, category, capacity, pricePerNight } = req.body;

        // Check if room number already exists
        const roomExists = await Room.findOne({ roomNumber });
        if (roomExists) {
            return res.status(400).json({ success: false, message: 'Room number already exists' });
        }

        // Create room first
        const room = await Room.create({
            roomNumber,
            category,
            capacity
        });

        // Automatically generate Bed documents for the room
        const bedPromises = [];
        for (let i = 1; i <= capacity; i++) {
            bedPromises.push(
                Bed.create({
                    bedNumber: `Bed-${i}`,
                    room: room._id,
                    pricePerNight: pricePerNight || 500, // default price if not specified
                    isOccupied: false
                })
            );
        }

        const createdBeds = await Promise.all(bedPromises);

        // Save references to the beds in the Room document
        room.beds = createdBeds.map(bed => bed._id);
        await room.save();

        // Query room again with beds populated to return to frontend
        const populatedRoom = await Room.findById(room._id).populate('beds');

        res.status(201).json({
            success: true,
            data: populatedRoom
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Update a Room
// @route   PUT /api/rooms/:id
// @access  Private (Super Admin & Reception)
exports.updateRoom = async (req, res) => {
    try {
        const { category } = req.body;
        let room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found' });
        }

        // Update fields allowed
        if (category) room.category = category;
        await room.save();

        // Price updates on all beds can be handled separately or passed as body
        if (req.body.pricePerNight) {
            await Bed.updateMany({ room: room._id }, { pricePerNight: req.body.pricePerNight });
        }

        room = await Room.findById(req.params.id).populate('beds');

        res.status(200).json({
            success: true,
            data: room
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Delete a Room
// @route   DELETE /api/rooms/:id
// @access  Private (Super Admin & Reception)
exports.deleteRoom = async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found' });
        }

        // Check if any bed in this room is occupied
        const occupiedBedsCount = await Bed.countDocuments({ room: room._id, isOccupied: true });
        if (occupiedBedsCount > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete room because one or more beds are currently occupied.'
            });
        }

        // Delete all beds associated with the room
        await Bed.deleteMany({ room: room._id });

        // Delete the room
        await Room.deleteOne({ _id: room._id });

        res.status(200).json({
            success: true,
            message: 'Room and its beds deleted successfully.'
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get all available beds (for guest checkout assign select option)
// @route   GET /api/rooms/available-beds
// @access  Private (Admins & Reception)
exports.getAvailableBeds = async (req, res) => {
    try {
        const availableBeds = await Bed.find({ isOccupied: false }).populate('room', 'roomNumber category');
        res.status(200).json({
            success: true,
            count: availableBeds.length,
            data: availableBeds
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
