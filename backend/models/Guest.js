const mongoose = require('mongoose');

const GuestSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please provide the guest full name'],
        trim: true
    },
    mobileNumber: {
        type: String,
        required: [true, 'Please provide the mobile number'],
        trim: true
    },
    idType: {
        type: String,
        enum: ['None', 'Aadhaar', 'Passport', 'VoterID', 'DrivingLicense'],
        default: 'None'
    },
    idNumber: {
        type: String,
        default: '',
        trim: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: [true, 'Please specify gender']
    },
    numberOfGuests: {
        type: Number,
        required: [true, 'Please specify number of guests'],
        default: 1
    },
    cityState: {
        type: String,
        required: [true, 'Please specify city/state of origin'],
        trim: true
    },
    checkInDateTime: {
        type: Date,
        required: true,
        default: Date.now
    },
    expectedCheckOutDateTime: {
        type: Date,
        required: [true, 'Please provide the expected checkout date & time']
    },
    actualCheckOutDateTime: {
        type: Date,
        default: null
    },
    bed: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bed',
        required: [true, 'Please assign a bed/room']
    },
    purposeOfStay: {
        type: String,
        required: [true, 'Please specify purpose of stay'],
        trim: true
    },
    mealPreference: {
        breakfast: { type: Boolean, default: false },
        lunch: { type: Boolean, default: false },
        dinner: { type: Boolean, default: false }
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending'
    },
    status: {
        type: String,
        enum: ['Active', 'CheckedOut'],
        default: 'Active'
    },
    couponCode: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Guest', GuestSchema);
