const Case = require('../models/Case');
const Role = require('../enums/Role');


const validateCaseAccess = async (req, res, next) => {
    try {
        const caseId = req.params?.caseId || req.body?.caseId || req.query?.caseId;

        if (!caseId) {
            return res.status(400).json({ message: 'Case ID is required' });
        }

        const caseDoc = await Case.findById(caseId);

        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        const user = req.user;

        if (
            user.role === Role.ADMIN ||
            user.role === Role.COURT_USER ||
            user.role === Role.FINANCIAL_ADMIN
        ) {
            req.case = caseDoc;
            return next();
        }

        // Case participants
        const userId = user._id || user.id;

        const isPlaintiff = caseDoc.plaintiff?.equals(userId);
        const isDefendant = caseDoc.defendant?.equals(userId);
        const isPlaintiffLawyer = caseDoc.plaintiffLawyer?.equals(userId);
        const isDefendantLawyer = caseDoc.defendantLawyer?.equals(userId);

        if (isPlaintiff || isDefendant || isPlaintiffLawyer || isDefendantLawyer) {
            req.case = caseDoc;
            return next();
        }

        // Police Station (only for pro bono cases)
        if (user.role === Role.POLICE_STATION && caseDoc.isProBono) {
            req.case = caseDoc;
            return next();
        }

        return res.status(403).json({ message: 'Not authorized to access this case' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during case access validation' });
    }
};

module.exports = validateCaseAccess;
