const jwt = require('jsonwebtoken');
const Otp = require('../models/Otp');
const User = require('../models/User');
const generateOtp = require('../utils/generateOtp');

/**
 * Generate JWT.
 */
const generateToken = (id, role, aadhaarNumber) => {
    return jwt.sign({ id, role, aadhaarNumber }, process.env.JWT_SECRET, {
        expiresIn: '1d',
    });
};

/**
 * @desc    Request OTP for login
 * @route   POST /api/auth/request-otp
 * @access  Public
 */
const requestOtp = async (req, res) => {
    try {
        const { aadhaarNumber } = req.body;
        // console.log(aadhaarNumber);
        // Validate input
        if (!aadhaarNumber || !/^\d{12}$/.test(aadhaarNumber)) {
            return res.status(400).json({ message: 'Invalid Aadhaar Number' });
        }

        // Check if user exists
        const user = await User.findOne({ aadhaarNumber });
        if (!user) {
            return res.status(404).json({ message: 'User not found with this Aadhaar Number' });
        }

    
        const otp = generateOtp();
        console.log("--------------- :::: "+otp)

        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await Otp.create({
            aadhaarNumber,
            otp,
            expiresAt
        });

        res.status(200).json({
            message: 'OTP sent successfully',
            otp
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Verify OTP and Login
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
const verifyOtp = async (req, res) => {
    try {
        const { aadhaarNumber, otp } = req.body;
        console.log(aadhaarNumber, otp);
        if (!aadhaarNumber || !otp) {
            return res.status(400).json({ message: 'Aadhaar Number and OTP are required' });
        }

        const otpRecord = await Otp.findOne({ aadhaarNumber }).sort({ createdAt: -1 });

        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        if (otpRecord.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (otpRecord.expiresAt < Date.now()) {
            return res.status(400).json({ message: 'OTP has expired' });
        }

        // Find User
        const user = await User.findOne({ aadhaarNumber });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate Token
        const token = generateToken(user._id, user.role, user.aadhaarNumber);

        // Delete used OTP (security best practice)
        await Otp.deleteOne({ _id: otpRecord._id });

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                role: user.role,
                aadhaarNumber: user.aadhaarNumber
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    requestOtp,
    verifyOtp
};
