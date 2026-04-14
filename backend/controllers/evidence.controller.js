const Evidence = require('../models/Evidence');
const Case = require('../models/Case');
const Hearing = require('../models/Hearing');
const CaseStatus = require('../enums/CaseStatus');
const Role = require('../enums/Role');

/**
 * Helper: Check if user is an allowed party to submit/edit evidence for a case.
 */
const isAllowedParty = (caseDoc, userId, userRole) => {
    if (caseDoc.plaintiff?.equals(userId)) return true;
    if (caseDoc.defendant?.equals(userId)) return true;
    if (caseDoc.plaintiffLawyer?.equals(userId)) return true;
    if (caseDoc.defendantLawyer?.equals(userId)) return true;
    if (userRole === Role.POLICE_STATION && caseDoc.isProBono) return true;
    return false;
};

/**
 * @desc    Upload evidence to a case
 * @route   POST /api/evidence
 * @access  Private (case parties)
 */
const uploadEvidence = async (req, res) => {
    try {
        const { caseId, hearingId, tag, description } = req.body;

        // 1. Validate required fields
        if (!caseId || !tag || !description || !req.file) {
            return res.status(400).json({ message: 'caseId, tag, description, and an evidence file are required' });
        }

        const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        const fileName = req.file.originalname;

        // 2. Fetch case 
        const caseDoc = req.case || await Case.findById(caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        // 3. Ensure case is not closed
        if (caseDoc.status === CaseStatus.CLOSED || caseDoc.status === CaseStatus.APPEALED) {
            return res.status(400).json({ message: 'Cannot submit evidence for a closed or appealed case' });
        }

        // 4. Verify user is an allowed party
        const userId = req.user._id || req.user.id;
        if (!isAllowedParty(caseDoc, userId, req.user.role)) {
            return res.status(403).json({ message: 'You are not authorized to submit evidence for this case' });
        }

        // 5. Optional hearingId validation
        if (hearingId) {
            const hearing = await Hearing.findById(hearingId);
            if (!hearing) {
                return res.status(404).json({ message: 'Hearing not found' });
            }
            if (!hearing.caseId.equals(caseDoc._id)) {
                return res.status(400).json({ message: 'Hearing does not belong to this case' });
            }
            if (hearing.isLocked) {
                return res.status(400).json({ message: 'Cannot attach evidence to a locked hearing' });
            }
        }

        // 6. Create evidence
        const evidence = await Evidence.create({
            caseId,
            hearingId: hearingId || undefined,
            uploadedBy: userId,
            fileUrl,
            fileName,
            tag,
            description,
            isLocked: false
        });

        res.status(201).json(evidence);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during evidence upload' });
    }
};

/**
 * @desc    Lock an evidence record (prevents future edits)
 * @route   PATCH /api/evidence/:id/lock
 * @access  Private (COURT_USER only)
 */
const lockEvidence = async (req, res) => {
    try {
        const evidence = await Evidence.findById(req.params.id);
        if (!evidence) {
            return res.status(404).json({ message: 'Evidence not found' });
        }

        if (evidence.isLocked) {
            return res.status(400).json({ message: 'Evidence is already locked' });
        }

        evidence.isLocked = true;
        await evidence.save();

        res.status(200).json(evidence);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during evidence lock' });
    }
};

/**
 * @desc    Update evidence (fileUrl)
 * @route   PATCH /api/evidence/:id
 * @access  Private (uploader or assigned lawyer of same side)
 */
const updateEvidence = async (req, res) => {
    try {
        const { tag, description } = req.body;

        // 1. Fetch evidence
        const evidence = await Evidence.findById(req.params.id);
        if (!evidence) {
            return res.status(404).json({ message: 'Evidence not found' });
        }

        // 2. Prevent update if locked
        if (evidence.isLocked) {
            return res.status(400).json({ message: 'This evidence is locked and cannot be updated' });
        }

        // 3. Fetch the related case
        const caseDoc = await Case.findById(evidence.caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Associated case not found' });
        }

        // 4. Prevent update if case is closed
        if (caseDoc.status === CaseStatus.CLOSED || caseDoc.status === CaseStatus.APPEALED) {
            return res.status(400).json({ message: 'Cannot update evidence for a closed or appealed case' });
        }

        // 5. Authorization: must be the uploader OR the assigned lawyer of the SAME side as the uploader
        const userId = req.user._id || req.user.id;
        const isUploader = evidence.uploadedBy.equals(userId);

        // Determine which side the uploader belongs to
        let uploaderSide = null;
        if (caseDoc.plaintiff?.equals(evidence.uploadedBy)) {
            uploaderSide = 'PLAINTIFF';
        } else if (caseDoc.defendant?.equals(evidence.uploadedBy)) {
            uploaderSide = 'DEFENDANT';
        }

        // Check if the requesting user is the lawyer for the same side
        let isSameSideLawyer = false;
        if (uploaderSide === 'PLAINTIFF' && caseDoc.plaintiffLawyer?.equals(userId)) {
            isSameSideLawyer = true;
        }
        if (uploaderSide === 'DEFENDANT' && caseDoc.defendantLawyer?.equals(userId)) {
            isSameSideLawyer = true;
        }

        if (!isUploader && !isSameSideLawyer) {
            return res.status(403).json({ message: 'You are not authorized to update this evidence' });
        }

        if (req.file) {
            evidence.fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
            evidence.fileName = req.file.originalname;
        }
        if (tag) evidence.tag = tag;
        if (description) evidence.description = description;

        await evidence.save();

        res.status(200).json(evidence);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during evidence update' });
    }
};

/**
 * @desc    Get evidence by hearing ID
 * @route   GET /api/evidence/hearing/:hearingId
 * @access  Private
 */
const getEvidenceByHearingId = async (req, res) => {
    try {
        const hearing = await Hearing.findById(req.params.hearingId);
        if (!hearing) {
            return res.status(404).json({ message: 'Hearing not found' });
        }

        const caseDoc = await Case.findById(hearing.caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        const user = req.user;
        const userId = user._id || user.id;

        // Fetch all evidence for this hearing
        let evidenceList = await Evidence.find({ hearingId: req.params.hearingId })
            .populate('uploadedBy', 'name role')
            .sort({ uploadedAt: -1 });

        // Filter visibility based on role
        if (user.role !== Role.COURT_USER && user.role !== Role.ADMIN) {
            // Determine user's side
            const isPlaintiffSide = caseDoc.plaintiff?.equals(userId) || caseDoc.plaintiffLawyer?.equals(userId);
            const isDefendantSide = caseDoc.defendant?.equals(userId) || caseDoc.defendantLawyer?.equals(userId);

            if (isPlaintiffSide) {
                // Plaintiff side can only see evidence uploaded by plaintiff or plaintiffLawyer
                evidenceList = evidenceList.filter(ev =>
                    caseDoc.plaintiff?.equals(ev.uploadedBy._id) ||
                    caseDoc.plaintiffLawyer?.equals(ev.uploadedBy._id)
                );
            } else if (isDefendantSide) {
                // Defendant side can only see evidence uploaded by defendant or defendantLawyer
                evidenceList = evidenceList.filter(ev =>
                    caseDoc.defendant?.equals(ev.uploadedBy._id) ||
                    caseDoc.defendantLawyer?.equals(ev.uploadedBy._id)
                );
            } else if (user.role === Role.POLICE_STATION && caseDoc.isProBono) {
                // Police station can only see their own evidence
                evidenceList = evidenceList.filter(ev => ev.uploadedBy._id.equals(userId));
            } else {
                // Not a valid participant
                return res.status(403).json({ message: 'Not authorized to view evidence for this case' });
            }
        }

        res.status(200).json(evidenceList);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching evidence' });
    }
};

/**
 * @desc    Delete evidence
 * @route   DELETE /api/evidence/:id
 * @access  Private (Uploader or COURT_USER)
 */
const deleteEvidence = async (req, res) => {
    try {
        const evidence = await Evidence.findById(req.params.id);
        if (!evidence) {
            return res.status(404).json({ message: 'Evidence not found' });
        }

        const isUploader = evidence.uploadedBy.equals(req.user.id || req.user._id);

        if (!isUploader) {
            return res.status(403).json({ message: 'Only the user who uploaded the evidence can delete it' });
        }

        if (evidence.hearingId) {
            const hearing = await Hearing.findById(evidence.hearingId);
            if (hearing && hearing.isLocked) {
                return res.status(400).json({ message: 'Hearing is locked, cannot delete evidence' });
            }
        }

        await evidence.deleteOne();

        res.status(200).json({ message: 'Evidence deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error deleting evidence' });
    }
};

module.exports = {
    uploadEvidence,
    lockEvidence,
    updateEvidence,
    getEvidenceByHearingId,
    deleteEvidence
};
