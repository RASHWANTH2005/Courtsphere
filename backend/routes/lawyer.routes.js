const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');
const Case = require('../models/Case');
const User = require('../models/User');

/**
 * @desc    Get clients for the current lawyer
 * @route   GET /api/lawyer/clients
 * @access  Private (LAWYER)
 */
router.get('/clients', verifyToken, authorizeRoles(Role.LAWYER), async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;

        const cases = await Case.find({
            $or: [
                { plaintiffLawyer: userId },
                { defendantLawyer: userId }
            ]
        })
            .populate('plaintiff', 'name text email phone')
            .populate('defendant', 'name text email phone');

        const clientsList = cases.map(c => {
            const isPlaintiffLawyer = c.plaintiffLawyer?.equals(userId) || c.plaintiffLawyer === userId;
            const clientDoc = isPlaintiffLawyer ? c.plaintiff : c.defendant;

            return {
                caseId: c._id,
                caseTitle: c.title,
                caseType: c.caseType,
                caseStatus: c.status,
                client: clientDoc,
                side: isPlaintiffLawyer ? 'PLAINTIFF' : 'DEFENDANT'
            };
        });

        res.json(clientsList);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
