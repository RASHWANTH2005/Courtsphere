const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { getUsersByRole } = require('../controllers/user.controller');

// GET /api/users?role=LAWYER
router.get('/', verifyToken, getUsersByRole);

module.exports = router;
