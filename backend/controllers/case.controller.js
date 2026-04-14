const Case = require('../models/Case');
const User = require('../models/User');
const CaseStatus = require('../enums/CaseStatus');
const CaseType = require('../enums/CaseType');
const Role = require('../enums/Role');

/**
 * @desc    Get all available (unclaimed) pro bono cases
 * @route   GET /api/cases/probono/available
 * @access  Private (LAWYER only)
 */
const getAvailableProBonoCases = async (req, res) => {
    try {
        const cases = await Case.find({
            isProBono: true,
            plaintiffLawyer: null,
            status: { $nin: [CaseStatus.CLOSED, CaseStatus.APPEALED] },
        })
            .sort({ createdAt: -1 })
            .populate('plaintiff', 'name role')
            .populate('defendant', 'name role')
            .populate('createdBy', 'name role');

        res.status(200).json(cases);
    } catch (error) {
        console.error('Error fetching pro bono cases:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Lawyer claims a pro bono case
 * @route   POST /api/cases/:id/claim-probono
 * @access  Private (LAWYER only)
 */
const claimProBonoCase = async (req, res) => {
    try {
        const lawyerId = req.user._id || req.user.id;
        const caseDoc = await Case.findById(req.params.id);

        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }
        if (!caseDoc.isProBono) {
            return res.status(400).json({ message: 'This is not a pro bono case' });
        }
        if (caseDoc.plaintiffLawyer) {
            return res.status(400).json({ message: 'This case has already been claimed by another lawyer' });
        }

        caseDoc.plaintiffLawyer = lawyerId;
        await caseDoc.save();

        const updated = await Case.findById(caseDoc._id)
            .populate('plaintiff', 'name role')
            .populate('defendant', 'name role')
            .populate('plaintiffLawyer', 'name role');

        res.status(200).json({ message: 'Pro bono case claimed successfully', case: updated });
    } catch (error) {
        console.error('Error claiming pro bono case:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Create a new case
 * @route   POST /api/cases
 * @access  Private (CLIENT)
 */
const createCase = async (req, res) => {

    try {
        const { title, description, caseType, defendantAadhaar, jurisdiction, isProBono, caseSubType } = req.body;

        // 1. Validate required fields
        if (!title || !description || !caseType || !defendantAadhaar || !jurisdiction) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // 2. Validate caseType
        if (!Object.values(CaseType).includes(caseType)) {
            return res.status(400).json({ message: 'Invalid Case Type' });
        }

        // 3. Find defendant
        const defendant = await User.findOne({ aadhaarNumber: defendantAadhaar });
        if (!defendant) {
            return res.status(404).json({ message: 'Defendant not found with this Aadhaar Number' });
        }

        // 4. Prevent self-filing
        if (req.user.id === defendant._id.toString()) {
            return res.status(400).json({ message: 'You cannot file a case against yourself' });
        }

        // 5. Create new Case
        const newCase = new Case({
            title,
            description,
            caseType,
            caseSubType: caseSubType || 'General', // Default if not provided
            plaintiff: req.user.id,
            defendant: defendant._id,
            jurisdiction,
            courtAssigned: 'Pending Assignment',
            status: CaseStatus.PENDING_ACK,
            createdBy: req.user._id || req.user.id,
            isProBono: isProBono || false,
            acknowledgmentDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
        });

        // 6. Save case
        const savedCase = await newCase.save();

        // 7. Return success
        res.status(201).json(savedCase);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during case creation' });
    }
};

/**
 * @desc    Get all cases for the logged-in user Based on role
 * @route   GET /api/cases
 * @access  Private
 */
const getCases = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const role = req.user.role;
        let query = {};

        if (role === Role.CLIENT) {
            query = { $or: [{ plaintiff: userId }, { defendant: userId }] };
        } else if (role === Role.LAWYER) {
            query = { $or: [{ plaintiffLawyer: userId }, { defendantLawyer: userId }] };
        } else if (role === Role.POLICE_STATION) {
            query = { createdBy: userId, isProBono: true };
        }
        // COURT_USER, FINANCIAL_ADMIN, ADMIN see all cases (empty filter)

        const cases = await Case.find(query)
            .sort({ createdAt: -1 })
            .populate('plaintiff', 'name role')
            .populate('defendant', 'name role')
            .populate('plaintiffLawyer', 'name role')
            .populate('defendantLawyer', 'name role');
        res.status(200).json(cases);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error fetching cases' });
    }
};

/**
 * @desc    Get case details by ID
 * @route   GET /api/cases/:id
 * @access  Private
 */
const getCaseById = async (req, res) => {
    try {
        const caseRecord = await Case.findById(req.params.id)
            .populate('plaintiff', 'name email aadhaarNumber')
            .populate('defendant', 'name email aadhaarNumber')
            .populate('plaintiffLawyer', 'name email phone')
            .populate('defendantLawyer', 'name email phone');

        if (!caseRecord) {
            return res.status(404).json({ message: 'Case not found' });
        }
        res.status(200).json(caseRecord);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error fetching case details' });
    }
};

/**
 * @desc    Validate defendant aadhaar exists
 * @route   POST /api/cases/validate-defendant
 * @access  Private (CLIENT, POLICE_STATION)
 */
const validateDefendant = async (req, res) => {
    try {
        const { aadhaarNumber } = req.body;
        if (!aadhaarNumber) {
            return res.status(400).json({ message: 'Aadhaar number is required' });
        }
        const user = await User.findOne({ aadhaarNumber });
        if (!user) {
            return res.status(404).json({ message: 'No user found with this Aadhaar number' });
        }
        res.status(200).json({ message: 'Defendant found', name: user.name });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error validating defendant' });
    }
};

/**
 * @desc    Acknowledge a case (COURT_USER only)
 * @route   PUT /api/cases/:id/acknowledge
 * @access  Private (COURT_USER)
 */
const acknowledgeCase = async (req, res) => {
    try {
        const caseRecord = await Case.findById(req.params.id);
        if (!caseRecord) {
            return res.status(404).json({ message: 'Case not found' });
        }

        if (caseRecord.status !== CaseStatus.PENDING_ACK) {
            return res.status(400).json({ message: 'Only PENDING_ACK cases can be acknowledged' });
        }

        caseRecord.status = CaseStatus.ACTIVE;
        await caseRecord.save();

        res.status(200).json({ message: 'Case acknowledged successfully', case: caseRecord });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error acknowledging case' });
    }
};

/**
 * @desc    Update case status (COURT_USER only)
 * @route   PUT /api/cases/:id/status
 * @access  Private (COURT_USER)
 */
const updateCaseStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!Object.values(CaseStatus).includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const caseRecord = await Case.findById(req.params.id);
        if (!caseRecord) {
            return res.status(404).json({ message: 'Case not found' });
        }

        caseRecord.status = status;
        await caseRecord.save();

        res.status(200).json({ message: 'Case status updated', case: caseRecord });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error updating case status' });
    }
};

module.exports = {
    createCase,
    getCases,
    getCaseById,
    validateDefendant,
    acknowledgeCase,
    updateCaseStatus,
    getAvailableProBonoCases,
    claimProBonoCase,
};
