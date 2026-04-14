const Case = require('../models/Case');
const CaseStatus = require('../enums/CaseStatus');
const { transitionCaseStatus } = require('../services/caseLifecycle.service');

/**
 * @desc    File an appeal for a closed case
 * @route   POST /api/cases/:id/appeal
 * @access  Private (plaintiff or defendant only)
 */
const fileAppeal = async (req, res) => {
    try {
       
        const originalCase = req.case || await Case.findById(req.params.id);
        if (!originalCase) {
            return res.status(404).json({ message: 'Case not found' });
        }

    
        if (originalCase.status !== CaseStatus.CLOSED) {
            return res.status(400).json({ message: 'Only CLOSED cases can be appealed' });
        }

      
        const userId = req.user._id || req.user.id;
        const isPlaintiff = originalCase.plaintiff?.equals(userId);
        const isDefendant = originalCase.defendant?.equals(userId);

        if (!isPlaintiff && !isDefendant) {
            return res.status(403).json({ message: 'Only the plaintiff or defendant can file an appeal' });
        }

        const existingAppeal = await Case.findOne({ parentCaseId: originalCase._id });
        if (existingAppeal) {
            return res.status(409).json({
                message: 'An appeal has already been filed for this case',
                appealCaseId: existingAppeal._id
            });
        }

        const appealCase = await Case.create({
            title: `Appeal - ${originalCase.title}`,
            description: `Appeal filed for case ${originalCase._id}`,
            caseType: originalCase.caseType,
            caseSubType: originalCase.caseSubType,
            plaintiff: originalCase.plaintiff,
            defendant: originalCase.defendant,
            jurisdiction: originalCase.jurisdiction,
            courtAssigned: 'Pending Assignment',
            status: CaseStatus.PENDING_ACK,
            parentCaseId: originalCase._id,
            isAppeal: true,
            isProBono: originalCase.isProBono,
            acknowledgmentDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });

       
        const userForLifecycle = {
            ...req.user,
            _id: req.user._id || req.user.id
        };
        await transitionCaseStatus(originalCase._id, CaseStatus.APPEALED, userForLifecycle);

        res.status(201).json({
            message: 'Appeal filed successfully',
            appealCase
        });

    } catch (error) {
        
        if (
            error.message === 'Invalid status transition' ||
            error.message === 'Unauthorized to perform this transition'
        ) {
            return res.status(400).json({ message: error.message });
        }
        console.error(error);
        res.status(500).json({ message: 'Server Error during appeal filing' });
    }
};

module.exports = { fileAppeal };
