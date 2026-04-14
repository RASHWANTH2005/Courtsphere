const User = require('../models/User');

/**
 * @desc    Get users by role
 * @route   GET /api/users
 * @access  Private
 */
const getUsersByRole = async (req, res) => {
    try {
        const { role } = req.query;
        let query = {};
        if (role) {
            query.role = role;
        }

        const users = await User.find(query).select('-password');
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getUsersByRole
};
