const Case = require('../models/Case');
const CaseStatus = require('../enums/CaseStatus');
const Role = require('../enums/Role');

/**
 * Mongoose service to handle case lifecycle transitions.
 */

// Define allowed transitions map
const allowedTransitions = {
    [CaseStatus.FILED]: [CaseStatus.PENDING_ACK],
    [CaseStatus.PENDING_ACK]: [CaseStatus.ACTIVE],
    [CaseStatus.ACTIVE]: [CaseStatus.ADJOURNED, CaseStatus.JUDGMENT_RESERVED],
    [CaseStatus.ADJOURNED]: [CaseStatus.ACTIVE],
    [CaseStatus.JUDGMENT_RESERVED]: [CaseStatus.CLOSED],
    [CaseStatus.CLOSED]: [CaseStatus.APPEALED],
    [CaseStatus.APPEALED]: [] // Terminal state for this case (new case created for appeal usually)
};

/**
 * Transitions a case to a new status.
 * @param {string} caseId - The ID of the case to transition.
 * @param {string} newStatus - The target status.
 * @param {object} currentUser - The user performing the action (must have role and _id).
 * @returns {Promise<object>} - The updated case document.
 * @throws {Error} - If transition is invalid or unauthorized.
 */
const transitionCaseStatus = async (caseId, newStatus, currentUser) => {
    const caseDoc = await Case.findById(caseId);

    if (!caseDoc) {
        throw new Error('Case not found');
    }

    // 1. Validate Transition
    const allowedNextStates = allowedTransitions[caseDoc.status];
    if (!allowedNextStates || !allowedNextStates.includes(newStatus)) {
        throw new Error(`Invalid status transition from ${caseDoc.status} to ${newStatus}`);
    }

    // 2. Validate Authority
    const isCourtUser = currentUser.role === Role.COURT_USER;
    const isPlaintiff = caseDoc.plaintiff.toString() === currentUser._id.toString();
    const isDefendant = caseDoc.defendant.toString() === currentUser._id.toString();

    // Logic:
    // - COURT_USER can perform ANY legal transition.
    // - PLAINTIFF or DEFENDANT can ONLY perform CLOSED -> APPEALED.

    let authorized = false;

    if (isCourtUser) {
        authorized = true;
    } else if (caseDoc.status === CaseStatus.CLOSED && newStatus === CaseStatus.APPEALED) {
        if (isPlaintiff || isDefendant) {
            authorized = true;
        }
    }

    if (!authorized) {
        throw new Error('Unauthorized to perform this transition');
    }

    // 3. Update Status
    caseDoc.status = newStatus;

    // Specific side effects can be added here (e.g., setting isAppeal flag if APPEALED)
    if (newStatus === CaseStatus.APPEALED) {
        caseDoc.isAppeal = true;
    }

    await caseDoc.save();
    return caseDoc;
};

module.exports = {
    transitionCaseStatus,
    allowedTransitions
};
