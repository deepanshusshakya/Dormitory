const mongoose = require('mongoose');

const MealLogSchema = new mongoose.Schema({
    guest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Guest',
        required: true
    },
    mealType: {
        type: String,
        enum: ['Breakfast', 'Lunch', 'Dinner'],
        required: true
    },
    servedDate: {
        type: String, // format YYYY-MM-DD
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    servedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
});

// Guest can only have one of each meal type on a given date
MealLogSchema.index({ guest: 1, mealType: 1, servedDate: 1 }, { unique: true });

module.exports = mongoose.model('MealLog', MealLogSchema);
