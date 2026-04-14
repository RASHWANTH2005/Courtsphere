const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { getTransactions } = require('../controllers/transaction.controller');

// GET /api/transactions
router.get('/', verifyToken, getTransactions);

module.exports = router;
