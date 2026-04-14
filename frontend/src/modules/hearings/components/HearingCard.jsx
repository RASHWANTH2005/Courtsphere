import toast from 'react-hot-toast';
import { Calendar, Construction } from 'lucide-react';

const HearingCard = ({ hearing, canManageHearings }) => {
    const formattedDate = new Date(hearing.hearingDate).toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });

    return (
        <div className={`bg-white rounded-xl shadow-sm border p-5 transition border-gray-100`}>
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{formattedDate}</h3>
                    {hearing.caseId && (
                        <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-medium text-gray-500">
                            <span className="bg-gray-100 px-2 py-1 rounded inline-flex items-center gap-1">
                                Plaintiff: <span className="text-gray-700 font-bold">{hearing.caseId.plaintiff?.name}</span>
                            </span>
                            <span className="bg-gray-100 px-2 py-1 rounded inline-flex items-center gap-1">
                                Defendant: <span className="text-gray-700 font-bold">{hearing.caseId.defendant?.name}</span>
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {hearing.caseId?.description && (
                <div className="mt-2 text-sm text-gray-600">
                    <p className="line-clamp-2 italic">"{hearing.caseId.description}"</p>
                </div>
            )}

            {hearing.description && (
                <div className="mt-3 text-sm text-gray-600 bg-indigo-50/50 p-3 rounded-lg border border-indigo-50">
                    <p className="font-semibold text-indigo-400 text-xs uppercase mb-1">Hearing Description</p>
                    <p className="whitespace-pre-wrap">{hearing.description}</p>
                </div>
            )}

            {(hearing.logs || hearing.outcome) && (
                <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {hearing.logs && (
                        <div className="mb-2">
                            <p className="font-semibold text-gray-400 text-xs uppercase mb-1">Logs</p>
                            <p className="whitespace-pre-wrap">{hearing.logs}</p>
                        </div>
                    )}
                    {hearing.outcome && (
                        <div>
                            <p className="font-semibold text-gray-400 text-xs uppercase mb-1">Outcome</p>
                            <p className="whitespace-pre-wrap">{hearing.outcome}</p>
                        </div>
                    )}
                </div>
            )}

            {hearing.nextHearingDate && (
                <div className="mt-3 text-sm font-medium text-indigo-700 bg-indigo-50 p-3 rounded-lg border border-indigo-100 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Next Hearing: {new Date(hearing.nextHearingDate).toLocaleDateString()}
                </div>
            )}

            {canManageHearings && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
                    <button
                        onClick={() => toast('Update feature coming soon!', { icon: <Construction className="w-4 h-4 text-orange-500" /> })}
                        className="text-xs font-semibold px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md transition"
                    >
                        Update Result
                    </button>
                    <button
                        onClick={() => toast('Delete feature coming soon!', { icon: <Construction className="w-4 h-4 text-orange-500" /> })}
                        className="text-xs font-semibold px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-md transition"
                    >
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
};

export default HearingCard;
