import { useMemo } from 'react';
import { ROLE } from '../../../constants/roles';

/**
 * Custom hook to encapsulate hearing permissions based on backend contract
 * @param {Object} caseStatus - The status of the parent case
 * @param {Object} user - The currently logged-in user
 */
const useHearingPermissions = (caseStatus, user) => {
    return useMemo(() => {
        if (!caseStatus || !user) {
            return {
                canScheduleHearing: false,
                canManageHearings: false,
            };
        }

        const role = user.role;

        // 1. Can Schedule Hearing?
        // Only COURT_USER can schedule, and only if the linked case is ACTIVE.
        const canScheduleHearing = role === ROLE.COURT_USER && caseStatus === 'ACTIVE';

        // 2. Can Manage Hearings? (Reschedule / Update Status)
        // Only COURT_USER can manage existing hearings regardless of case status.
        const canManageHearings = role === ROLE.COURT_USER;

        return {
            canScheduleHearing,
            canManageHearings
        };
    }, [caseStatus, user]);
};

export default useHearingPermissions;
