const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');
const Case = require('../models/Case');

/**
 * @desc    Get lawyer(s) for the current client
 * @route   GET /api/client/lawyers
 * @access  Private (CLIENT)
 */
router.get('/lawyers', verifyToken, authorizeRoles(Role.CLIENT), async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;

        const cases = await Case.find({
            $or: [
                { plaintiff: userId, plaintiffLawyer: { $ne: null } },
                { defendant: userId, defendantLawyer: { $ne: null } }
            ]
        })
            .populate('plaintiffLawyer', 'name specialization experienceYears email')
            .populate('defendantLawyer', 'name specialization experienceYears email');

        const lawyersList = cases.map(c => {
            const isPlaintiff = c.plaintiff?.equals(userId) || c.plaintiff === userId;
            const lawyerDoc = isPlaintiff ? c.plaintiffLawyer : c.defendantLawyer;

            return {
                caseId: c._id,
                caseTitle: c.title,
                caseStatus: c.status,
                lawyer: lawyerDoc,
                side: isPlaintiff ? 'PLAINTIFF' : 'DEFENDANT'
            };
        });

        res.json(lawyersList);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
