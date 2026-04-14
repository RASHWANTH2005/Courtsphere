const express = require('express');
const router = express.Router();
const {
    createCase,
    getCases,
    getCaseById,
    validateDefendant,
    acknowledgeCase,
    updateCaseStatus,
    getAvailableProBonoCases,
    claimProBonoCase,
} = require('../controllers/case.controller');
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');

router.post('/', verifyToken, authorizeRoles(Role.CLIENT, Role.POLICE_STATION), createCase);

router.get('/', verifyToken, getCases);


router.get('/probono/available', verifyToken, authorizeRoles(Role.LAWYER), getAvailableProBonoCases);


router.post('/validate-defendant', verifyToken, authorizeRoles(Role.CLIENT, Role.POLICE_STATION), validateDefendant);


router.get('/:id', verifyToken, getCaseById);

router.post('/:id/claim-probono', verifyToken, authorizeRoles(Role.LAWYER), claimProBonoCase);

router.put('/:id/acknowledge', verifyToken, authorizeRoles(Role.COURT_USER), acknowledgeCase);

router.put('/:id/status', verifyToken, authorizeRoles(Role.COURT_USER), updateCaseStatus);

module.exports = router;
