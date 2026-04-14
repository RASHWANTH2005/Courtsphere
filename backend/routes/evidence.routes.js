const express = require('express');
const router = express.Router();
const { uploadEvidence, lockEvidence, updateEvidence, getEvidenceByHearingId, deleteEvidence } = require('../controllers/evidence.controller');
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const validateCaseAccess = require('../middleware/validateCaseAccess');
const upload = require('../middleware/upload');
const Role = require('../enums/Role');

router.post(
    '/',
    verifyToken,
    upload.single('evidence'),
    validateCaseAccess,
    uploadEvidence
);

router.patch(
    '/:id/lock',
    verifyToken,
    authorizeRoles(Role.COURT_USER),
    lockEvidence
);

router.patch(
    '/:id',
    verifyToken,
    upload.single('evidence'),
    updateEvidence
);

router.get(
    '/hearing/:hearingId',
    verifyToken,
    getEvidenceByHearingId
);

router.delete(
    '/:id',
    verifyToken,
    deleteEvidence
);

module.exports = router;
