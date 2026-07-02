const mongoose = require('mongoose');

const BedSchema = new mongoose.Schema({
    bedNumber: {
        type: String,
        required: [true, 'Please provide a bed number/label'],
        trim: true
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },
    isOccupied: {
        type: Boolean,
        default: false
    },
    pricePerNight: {
        type: Number,
        required: [true, 'Please specify price per night'],
        default: 0
    },
    currentGuest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Guest',
        default: null
    }
});

// Compound unique key for bedNumber in a particular room
BedSchema.index({ room: 1, bedNumber: 1 }, { unique: true });

module.exports = mongoose.model('Bed', BedSchema);
