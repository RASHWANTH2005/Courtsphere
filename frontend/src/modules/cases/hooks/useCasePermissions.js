import { useMemo } from 'react';
import { ROLE } from '../../../constants/roles';

/**
 * Custom hook to encapsulate case lifecycle rules
 * @param {Object} caseData - The fully populated case details document
 * @param {Object} user - The currently logged-in user
 * @returns {Object} permissions object dictating UI visibility
 */
const useCasePermissions = (caseData, user) => {
    return useMemo(() => {
        if (!caseData || !user) {
            return {
                canScheduleHearing: false,
                canUploadEvidence: false,
                canFileAppeal: false,
                isPartyToCase: false,
            };
        }

        const role = user.role;
        const status = caseData.status;

        const userId = user._id || user.id;

        // 1. Is the current user the Plaintiff OR Defendant?
        const isPlaintiff = caseData.plaintiff?._id === userId || caseData.plaintiff === userId;
        const isDefendant = caseData.defendant?._id === userId || caseData.defendant === userId;
        const isPartyToCase = isPlaintiff || isDefendant;

        // 2. Can schedule hearing? (Only COURT_USER on ACTIVE cases)
        const canScheduleHearing = role === ROLE.COURT_USER && status === 'ACTIVE';

        // 3. Can upload evidence? (Only LAWYER on ACTIVE or APPEALED cases)
        const canUploadEvidence = role === ROLE.LAWYER && ['ACTIVE', 'APPEALED'].includes(status);

        // 4. Can file appeal? 
        // CRITICAL FIX: Only if CLOSED *AND* the user is the actual plaintiff or defendant
        const canFileAppeal = status === 'CLOSED' && isPartyToCase;

        // 5. Can acknowledge case? (COURT_USER on PENDING_ACK cases)
        const canAcknowledge = role === ROLE.COURT_USER && status === 'PENDING_ACK';

        // 6. Can close case? (COURT_USER on ACTIVE cases)
        const canCloseCase = role === ROLE.COURT_USER && status === 'ACTIVE';

        // 7. Can create invoice? (LAWYER on ACTIVE or PENDING_ACK cases if assigned to it)
        const isAssignedLawyer = caseData.plaintiffLawyer === userId || caseData.defendantLawyer === userId ||
            caseData.plaintiffLawyer?._id === userId || caseData.defendantLawyer?._id === userId;
        const canCreateInvoice = role === ROLE.LAWYER && ['ACTIVE', 'PENDING_ACK'].includes(status) && isAssignedLawyer;

        return {
            canScheduleHearing,
            canUploadEvidence,
            canFileAppeal,
            isPartyToCase,
            canAcknowledge,
            canCloseCase,
            canCreateInvoice
        };
    }, [caseData, user]);
};

export default useCasePermissions;
