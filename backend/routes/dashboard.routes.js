const express = require('express');
const router = express.Router();
const {
    getClientDashboard,
    getLawyerDashboard,
    getCourtDashboard,
    getFinanceDashboard,
    getPoliceDashboard
} = require('../controllers/dashboard.controller');
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');

router.get('/client', verifyToken, authorizeRoles(Role.CLIENT), getClientDashboard);
router.get('/lawyer', verifyToken, authorizeRoles(Role.LAWYER), getLawyerDashboard);
router.get('/court', verifyToken, authorizeRoles(Role.COURT_USER), getCourtDashboard);
router.get('/finance', verifyToken, authorizeRoles(Role.FINANCIAL_ADMIN), getFinanceDashboard);
router.get('/police', verifyToken, authorizeRoles(Role.POLICE_STATION), getPoliceDashboard);

module.exports = router;
