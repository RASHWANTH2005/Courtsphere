import { useState, useEffect } from 'react';
import { getHearingsByCaseId } from '../hearing.api';
import useHearingPermissions from '../hooks/useHearingPermissions';
import HearingCard from './HearingCard';
import ScheduleHearingModal from './ScheduleHearingModal';
import toast from 'react-hot-toast';

const HearingList = ({ caseId, caseStatus, user }) => {
    const [hearings, setHearings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);

    const { canScheduleHearing, canManageHearings } = useHearingPermissions(caseStatus, user);

    const fetchHearings = async (signal) => {
        try {
            setLoading(true);
            const { data } = await getHearingsByCaseId(caseId, { signal });
            setHearings(data);
            setError(null);
        } catch (err) {
            if (err.name === 'CanceledError') return;
            setError('Failed to fetch hearings.');
            toast.error('Could not load hearings.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const abortController = new AbortController();
        if (caseId) {
            fetchHearings(abortController.signal);
        }
        return () => abortController.abort();
    }, [caseId]);

    const handleRefetch = () => {
        fetchHearings();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">Case Hearings</h3>
            </div>

            {
                loading && (
                    <div className="space-y-4">
                        {[1, 2].map((i) => (
                            <div key={i} className="animate-pulse bg-gray-50 h-32 rounded-xl border border-gray-100"></div>
                        ))}
                    </div>
                )
            }

            {
                !loading && error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200">
                        {error}
                    </div>
                )
            }

            {
                !loading && !error && hearings.length === 0 && (
                    <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
                        <p className="text-gray-500 text-sm">No hearings scheduled for this case yet.</p>
                    </div>
                )
            }

            {
                !loading && !error && hearings.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {hearings.map(hearing => (
                            <HearingCard
                                key={hearing._id}
                                hearing={hearing}
                                canManageHearings={canManageHearings}
                                onUpdate={handleRefetch}
                            />
                        ))}
                    </div>
                )
            }

            <ScheduleHearingModal
                isOpen={isScheduleOpen}
                onClose={() => setIsScheduleOpen(false)}
                caseId={caseId}
                onHearingScheduled={handleRefetch}
            />
        </div >
    );
};

export default HearingList;
