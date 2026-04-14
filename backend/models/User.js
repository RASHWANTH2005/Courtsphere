const mongoose = require('mongoose');
const Role = require('../enums/Role');

const userSchema = new mongoose.Schema({
    aadhaarNumber: {
        type: String,
        required: true,
        unique: true,
        length: 12,
        match: /^\d{12}$/
    },
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true,
        min: 18
    },
    address: {
        type: String,
        required: true
    },
    occupation: {
        type: String
    },
    phone: {
        type: String,
        required: true,
        match: /^\d{10}$/
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: /^\S+@\S+\.\S+$/
    },
    role: {
        type: String,
        enum: Object.values(Role),
        required: true
    },
    specialization: {
        type: String,
        required: function () { return this.role === Role.LAWYER; }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

module.exports = mongoose.model('User', userSchema);
