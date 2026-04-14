const express = require('express');
const router = express.Router();
const {
    createLawyerRequest,
    acceptLawyerRequest,
    rejectLawyerRequest,
    getMyRequests
} = require('../controllers/lawyerRequest.controller');
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');

router.get(
    '/mine',
    verifyToken,
    authorizeRoles(Role.LAWYER),
    getMyRequests
);

router.post(
    '/',
    verifyToken,
    authorizeRoles(Role.CLIENT),
    createLawyerRequest
);

router.patch(
    '/:id/accept',
    verifyToken,
    authorizeRoles(Role.LAWYER),
    acceptLawyerRequest
);

router.patch(
    '/:id/reject',
    verifyToken,
    authorizeRoles(Role.LAWYER),
    rejectLawyerRequest
);

module.exports = router;
