const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams allows access to :id from parent router
const { fileAppeal } = require('../controllers/appeal.controller');
const verifyToken = require('../middleware/verifyToken');
const validateCaseAccess = require('../middleware/validateCaseAccess');

// File an appeal for a closed case (plaintiff or defendant only, enforced in controller)
router.post(
    '/',
    verifyToken,
    validateCaseAccess,
    fileAppeal
);

module.exports = router;
