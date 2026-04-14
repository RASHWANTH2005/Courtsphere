const Hearing = require('../models/Hearing');
const Case = require('../models/Case');

/**
 * @desc    Get hearings by case ID
 * @route   GET /api/hearings/case/:caseId
 * @access  Private
 */
const getHearingsByCaseId = async (req, res) => {
    try {
        const hearings = await Hearing.find({ caseId: req.params.caseId })
            .populate({
                path: 'caseId',
                populate: [
                    { path: 'plaintiff', select: 'name' },
                    { path: 'defendant', select: 'name' }
                ]
            })
            .sort({ hearingDate: 1 });
        res.status(200).json(hearings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching hearings' });
    }
};

/**
 * @desc    Schedule a new hearing
 * @route   POST /api/hearings
 * @access  Private (COURT_USER)
 */
const scheduleHearing = async (req, res) => {
    try {
        const { caseId, hearingDate, description } = req.body;

        // Verify case exists and is ACTIVE
        const linkedCase = await Case.findById(caseId);
        if (!linkedCase) {
            return res.status(404).json({ message: 'Linked case not found' });
        }

        if (linkedCase.status !== 'ACTIVE') {
            return res.status(400).json({ message: 'Hearings can only be scheduled for ACTIVE cases' });
        }

        const newHearing = new Hearing({
            caseId,
            hearingDate,
            description,
            createdBy: req.user.id
        });

        const savedHearing = await newHearing.save();
        res.status(201).json(savedHearing);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error scheduling hearing' });
    }
};

/**
 * @desc    Reschedule a hearing
 * @route   PUT /api/hearings/:id/reschedule
 * @access  Private (COURT_USER)
 */
const rescheduleHearing = async (req, res) => {
    try {
        const { hearingDate, notes } = req.body;

        const hearing = await Hearing.findById(req.params.id);
        if (!hearing) {
            return res.status(404).json({ message: 'Hearing not found' });
        }

        if (hearing.status === 'COMPLETED') {
            return res.status(400).json({ message: 'Cannot reschedule a completed hearing' });
        }

        hearing.hearingDate = hearingDate;
        if (notes !== undefined) {
            hearing.notes = notes;
        }

        const updatedHearing = await hearing.save();
        res.status(200).json(updatedHearing);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error rescheduling hearing' });
    }
};

/**
 * @desc    Update hearing status
 * @route   PUT /api/hearings/:id/status
 * @access  Private (COURT_USER)
 */
const updateHearingStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = ['SCHEDULED', 'COMPLETED', 'ADJOURNED', 'CANCELLED'];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid hearing status' });
        }

        const hearing = await Hearing.findById(req.params.id);
        if (!hearing) {
            return res.status(404).json({ message: 'Hearing not found' });
        }

        hearing.status = status;
        const updatedHearing = await hearing.save();
        res.status(200).json(updatedHearing);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error updating hearing status' });
    }
};

/**
 * @desc    Lock hearing
 * @route   PATCH /api/hearings/:id/lock
 * @access  Private (COURT_USER)
 */
const lockHearing = async (req, res) => {
    try {
        const hearing = await Hearing.findById(req.params.id);
        if (!hearing) return res.status(404).json({ message: 'Hearing not found' });

        hearing.isLocked = true;
        await hearing.save();
        res.status(200).json(hearing);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error locking hearing' });
    }
};

/**
 * @desc    Update hearing logs
 * @route   PATCH /api/hearings/:id/logs
 * @access  Private (COURT_USER)
 */
const updateHearingLogs = async (req, res) => {
    try {
        const { logs } = req.body;
        const hearing = await Hearing.findById(req.params.id);

        if (!hearing) {
            return res.status(404).json({ message: 'Hearing not found' });
        }

        hearing.logs = logs;
        await hearing.save();
        res.status(200).json(hearing);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error updating hearing logs' });
    }
};

/**
 * @desc    Delete hearing
 * @route   DELETE /api/hearings/:id
 * @access  Private (COURT_USER)
 */
const deleteHearing = async (req, res) => {
    try {
        const hearing = await Hearing.findById(req.params.id);
        if (!hearing) return res.status(404).json({ message: 'Hearing not found' });

        await hearing.deleteOne();
        res.status(200).json({ message: 'Hearing deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error deleting hearing' });
    }
};

module.exports = {
    getHearingsByCaseId,
    scheduleHearing,
    rescheduleHearing,
    updateHearingStatus,
    lockHearing,
    updateHearingLogs,
    deleteHearing
};
