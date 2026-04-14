import { useState, useEffect } from 'react';
import { getHearingsByCaseId } from '../hearing.api';
import useHearingPermissions from '../hooks/useHearingPermissions';
import HearingTimelineItem from './HearingTimelineItem';
import { AlertTriangle } from 'lucide-react';

const HearingTimeline = ({ caseId, caseStatus, user }) => {
    const [hearings, setHearings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedId, setExpandedId] = useState(null);

    const { canManageHearings } = useHearingPermissions(caseStatus);

    const fetchHearings = async () => {
        try {
            setLoading(true);
            const { data } = await getHearingsByCaseId(caseId);
            setHearings(data);

            // Auto-expand the next upcoming hearing or the last active hearing
            if (data.length > 0) {
                const now = new Date();
                const upcoming = data.find(h => new Date(h.hearingDate) >= now && h.status !== 'COMPLETED');
                if (upcoming) {
                    setExpandedId(upcoming._id);
                } else {
                    setExpandedId(data[data.length - 1]._id);
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load hearings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (caseId) fetchHearings();
    }, [caseId]);

    const handleRefetch = () => {
        fetchHearings();
    };

    const handleToggle = (id) => {
        setExpandedId(prev => prev === id ? null : id);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-800">Hearing Timeline</h3>
            </div>

            {loading && (
                <div className="space-y-4">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="flex gap-4 animate-pulse">
                            <div className="w-4 h-full pt-4 flex flex-col items-center">
                                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                                <div className="w-px h-24 bg-gray-200 mt-2"></div>
                            </div>
                            <div className="flex-1 bg-gray-100 h-28 rounded-xl"></div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-3 shadow-sm border border-red-100">
                    <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" /> {error}
                </div>
            )}

            {!loading && !error && hearings.length === 0 && (
                <div className="text-center py-10 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-gray-500 font-medium text-sm">No hearings have been scheduled for this case yet.</p>
                </div>
            )}

            {!loading && hearings.length > 0 && (
                <div className="relative py-8">
                    {/* Centered Vertical Spine */}
                    <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 bg-gray-200"></div>

                    {/* Left aligned spine for mobile */}
                    <div className="md:hidden absolute left-6 top-0 bottom-0 w-1 bg-gray-200"></div>

                    <div className="space-y-8 md:space-y-4">
                        {hearings.map((hearing, index) => (
                            <HearingTimelineItem
                                key={hearing._id}
                                hearing={hearing}
                                user={user}
                                index={index}
                                isLast={index === hearings.length - 1}
                                canManageHearings={canManageHearings}
                                isExpanded={expandedId === hearing._id}
                                onToggle={() => handleToggle(hearing._id)}
                                onUpdate={handleRefetch}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default HearingTimeline;
