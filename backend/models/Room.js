const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: [true, 'Please provide a room number or name'],
        unique: true,
        trim: true
    },
    category: {
        type: String,
        enum: ['Standard', 'Deluxe', 'Dormitory Suite'],
        default: 'Standard'
    },
    capacity: {
        type: Number,
        required: [true, 'Please specify the room capacity'],
        default: 1
    },
    beds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bed'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Room', RoomSchema);
