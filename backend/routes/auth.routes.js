const express = require('express');
const router = express.Router();

const { requestOtp, verifyOtp } = require('../controllers/auth.controller');
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role'); // ← You forgot this

router.post('/request-otp', requestOtp);
router.post('/verify-otp', verifyOtp);

// // Test authentication
// router.get('/test-auth', verifyToken, (req, res) => {
//     res.json({
//         message: 'Authenticated',
//         user: req.user
//     });
// });

// // Test role authorization
// router.get(
//     '/test-role',
//     verifyToken,
//     authorizeRoles(Role.COURT_USER),
//     (req, res) => {
//         res.json({ message: 'Court user access granted' });
//     }
// );

module.exports = router;