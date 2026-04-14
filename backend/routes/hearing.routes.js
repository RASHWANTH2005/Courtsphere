const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');
const {
    getHearingsByCaseId,
    scheduleHearing,
    rescheduleHearing,
    updateHearingStatus,
    lockHearing,
    updateHearingLogs,
    deleteHearing
} = require('../controllers/hearing.controller');

router.use(verifyToken);

router.get('/case/:caseId', getHearingsByCaseId);

router.post('/', authorizeRoles(Role.COURT_USER), scheduleHearing);

router.put('/:id/reschedule', authorizeRoles(Role.COURT_USER), rescheduleHearing);

router.put('/:id/status', authorizeRoles(Role.COURT_USER), updateHearingStatus);

router.patch('/:id/lock', authorizeRoles(Role.COURT_USER), lockHearing);

router.delete('/:id', authorizeRoles(Role.COURT_USER), deleteHearing);

router.patch('/:id/logs', authorizeRoles(Role.COURT_USER), updateHearingLogs);

module.exports = router;
