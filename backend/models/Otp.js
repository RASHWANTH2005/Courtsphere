const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    aadhaarNumber: {
        type: String,
        required: true,
        match: /^\d{12}$/
    },
    otp: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true,
        default: Date.now
    }
}, { timestamps: true });

// If we strictly follow validation "expiresAt", we can set the index on it.
// However, the standard way in Mongoose is usually `createdAt` with `expires`.
// Let's do `expiresAt` field and make the index 0 so it expires at that time.
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Otp', otpSchema);
