const LawyerRequest = require('../models/LawyerRequest');
const Case = require('../models/Case');
const User = require('../models/User');
const Role = require('../enums/Role');

/**
 * @desc    Create a lawyer request
 * @route   POST /api/lawyer-requests
 * @access  Private (CLIENT)
 */
const createLawyerRequest = async (req, res) => {
    try {
        const { caseId, lawyerId, side } = req.body;

        // 1. Validate required fields
        if (!caseId || !lawyerId || !side) {
            return res.status(400).json({ message: 'caseId, lawyerId, and side are required' });
        }

        if (!['PLAINTIFF', 'DEFENDANT'].includes(side)) {
            return res.status(400).json({ message: 'side must be PLAINTIFF or DEFENDANT' });
        }

        // 2. Fetch case
        const caseDoc = await Case.findById(caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        // 3. Ensure case is at a valid stage for lawyer assignment
        if (caseDoc.status !== 'PENDING_ACK' && caseDoc.status !== 'ACTIVE') {
            return res.status(400).json({ message: 'Cannot request lawyer at this stage' });
        }

        const userId = req.user._id || req.user.id;

        // 3. Ensure the requesting client is a party to the case
        const isPlaintiff = caseDoc.plaintiff?.equals(userId);
        const isDefendant = caseDoc.defendant?.equals(userId);

        if (!isPlaintiff && !isDefendant) {
            return res.status(403).json({ message: 'You are not a party to this case' });
        }

        // 4. Ensure side matches user's role in the case
        if (isPlaintiff && side !== 'PLAINTIFF') {
            return res.status(400).json({ message: 'Plaintiff can only request for the PLAINTIFF side' });
        }
        if (isDefendant && side !== 'DEFENDANT') {
            return res.status(400).json({ message: 'Defendant can only request for the DEFENDANT side' });
        }

        // 5. Ensure the target is a LAWYER
        const lawyer = await User.findById(lawyerId);
        if (!lawyer) {
            return res.status(404).json({ message: 'Lawyer not found' });
        }
        if (lawyer.role !== Role.LAWYER) {
            return res.status(400).json({ message: 'Target user is not a Lawyer' });
        }

        // 6. Ensure the side is not already assigned in the case
        if (side === 'PLAINTIFF' && caseDoc.plaintiffLawyer) {
            return res.status(400).json({ message: 'A lawyer is already assigned to the plaintiff side' });
        }
        if (side === 'DEFENDANT' && caseDoc.defendantLawyer) {
            return res.status(400).json({ message: 'A lawyer is already assigned to the defendant side' });
        }

        // 7. Prevent assigning same lawyer to both sides
        if (side === 'PLAINTIFF' && caseDoc.defendantLawyer?.equals(lawyerId)) {
            return res.status(400).json({ message: 'Lawyer is already assigned to the opposing side' });
        }
        if (side === 'DEFENDANT' && caseDoc.plaintiffLawyer?.equals(lawyerId)) {
            return res.status(400).json({ message: 'Lawyer is already assigned to the opposing side' });
        }

        // 8. Create request (unique index in model will catch exact duplicates)
        const lawyerRequest = await LawyerRequest.create({
            caseId,
            clientId: userId,
            lawyerId,
            side
        });

        res.status(201).json(lawyerRequest);

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'A pending request already exists for this case, lawyer, and side' });
        }
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Accept a lawyer request
 * @route   PATCH /api/lawyer-requests/:id/accept
 * @access  Private (LAWYER)
 */
const acceptLawyerRequest = async (req, res) => {
    try {
        const lawyerRequest = await LawyerRequest.findById(req.params.id);

        if (!lawyerRequest) {
            return res.status(404).json({ message: 'Lawyer request not found' });
        }

        const userId = req.user._id || req.user.id;

        // Must be the lawyer named in the request
        if (!lawyerRequest.lawyerId.equals(userId)) {
            return res.status(403).json({ message: 'You are not the lawyer in this request' });
        }

        // Cannot accept an already-processed request
        if (lawyerRequest.status !== 'PENDING') {
            return res.status(400).json({ message: `Request is already ${lawyerRequest.status}` });
        }

        // Fetch case
        const caseDoc = await Case.findById(lawyerRequest.caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        // Re-check that the side is still not assigned (race condition guard)
        if (lawyerRequest.side === 'PLAINTIFF' && caseDoc.plaintiffLawyer) {
            return res.status(400).json({ message: 'A lawyer is already assigned to the plaintiff side' });
        }
        if (lawyerRequest.side === 'DEFENDANT' && caseDoc.defendantLawyer) {
            return res.status(400).json({ message: 'A lawyer is already assigned to the defendant side' });
        }

        // Assign lawyer to the case
        if (lawyerRequest.side === 'PLAINTIFF') {
            caseDoc.plaintiffLawyer = userId;
        } else {
            caseDoc.defendantLawyer = userId;
        }

        await caseDoc.save();

        // Update request status
        lawyerRequest.status = 'ACCEPTED';
        await lawyerRequest.save();

        res.status(200).json(lawyerRequest);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Reject a lawyer request
 * @route   PATCH /api/lawyer-requests/:id/reject
 * @access  Private (LAWYER)
 */
const rejectLawyerRequest = async (req, res) => {
    try {
        const lawyerRequest = await LawyerRequest.findById(req.params.id);

        if (!lawyerRequest) {
            return res.status(404).json({ message: 'Lawyer request not found' });
        }

        const userId = req.user._id || req.user.id;

        // Must be the lawyer named in the request
        if (!lawyerRequest.lawyerId.equals(userId)) {
            return res.status(403).json({ message: 'You are not the lawyer in this request' });
        }

        // Cannot reject an already-processed request
        if (lawyerRequest.status !== 'PENDING') {
            return res.status(400).json({ message: `Request is already ${lawyerRequest.status}` });
        }

        lawyerRequest.status = 'REJECTED';
        await lawyerRequest.save();

        res.status(200).json(lawyerRequest);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Get lawyer requests for the current lawyer
 * @route   GET /api/lawyer-requests/mine
 * @access  Private (LAWYER)
 */
const getMyRequests = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;

        const requests = await LawyerRequest.find({ lawyerId: userId })
            .populate({
                path: 'caseId',
                select: 'title description caseType jurisdiction status plaintiff defendant plaintiffLawyer defendantLawyer',
                populate: [
                    { path: 'plaintiff', select: 'name' },
                    { path: 'defendant', select: 'name' }
                ]
            })
            .populate('clientId', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json(requests);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createLawyerRequest,
    acceptLawyerRequest,
    rejectLawyerRequest,
    getMyRequests
};
