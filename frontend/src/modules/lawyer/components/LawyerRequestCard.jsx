import React from 'react';
import { useNavigate } from 'react-router-dom';
import LawyerRequestStatusBadge from './LawyerRequestStatusBadge';
import { CheckCircle2, XCircle } from 'lucide-react';

const LawyerRequestCard = ({ request, onAccept, onReject, loadingActionId }) => {
    const navigate = useNavigate();
    const caseData = request.caseId || {};
    const isLoading = loadingActionId === request._id;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        {caseData.title || 'Unknown Case'}
                        <LawyerRequestStatusBadge status={request.status} />
                    </h3>
                    <p className="text-xs text-gray-500 font-mono mt-1">Case ID: {caseData._id}</p>
                </div>
                <button
                    onClick={() => navigate(`/cases/${caseData._id}`)}
                    className="text-xs font-semibold px-3 py-1.5 bg-gray-50 text-indigo-600 border border-gray-200 hover:bg-gray-100 rounded-md transition"
                >
                    View Case
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 border-t border-gray-50 pt-4">
                {/* Case Info */}
                <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Case Details</p>
                    <div className="text-sm text-gray-700 space-y-1">
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Type:</span> {caseData.caseType}</p>
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Jurisdiction:</span> {caseData.jurisdiction}</p>
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Status:</span> <span className="font-semibold">{caseData.status}</span></p>
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Plaintiff:</span> {caseData.plaintiff?.name || 'Unknown'}</p>
                        <p><span className="font-medium text-gray-500 w-20 inline-block">Defendant:</span> {caseData.defendant?.name || 'Unknown'}</p>
                    </div>
                </div>

                {/* Request Info */}
                <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Request Details</p>
                    <div className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 space-y-1 border border-gray-100">
                        <p><span className="font-medium text-gray-500">Requested Side:</span> <span className="font-bold text-indigo-600">{request.side}</span></p>
                        <p><span className="font-medium text-gray-500">Requested By:</span> {request.clientId?.name || 'Unknown Client'}</p>
                        <p><span className="font-medium text-gray-500">Date:</span> {new Date(request.createdAt).toLocaleDateString()}</p>
                        {request.comment && (
                            <div className="mt-2 pt-2 border-t border-gray-200">
                                <p className="font-medium text-gray-500 text-xs mb-1">Comment:</p>
                                <p className="text-gray-600 italic text-sm">"{request.comment}"</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                {request.status === 'PENDING' && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => onReject(request._id)}
                            disabled={isLoading}
                            className="text-xs font-semibold px-4 py-2 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 rounded-lg transition disabled:opacity-50"
                        >
                            Reject
                        </button>
                        <button
                            onClick={() => onAccept(request._id)}
                            disabled={isLoading}
                            className="text-xs font-semibold px-4 py-2 bg-green-600 text-white border border-green-700 hover:bg-green-700 rounded-lg transition shadow-sm disabled:opacity-50"
                        >
                            Accept
                        </button>
                    </div>
                )}
                {request.status === 'ACCEPTED' && (
                    <span className="text-sm font-semibold text-green-600 flex items-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-md">
                        <CheckCircle2 className="w-4 h-4" /> You accepted this request
                    </span>
                )}
                {request.status === 'REJECTED' && (
                    <span className="text-sm font-semibold text-red-600 flex items-center gap-1.5 bg-red-50 px-3 py-1.5 rounded-md">
                        <XCircle className="w-4 h-4" /> You rejected this request
                    </span>
                )}
            </div>
        </div>
    );
};

export default LawyerRequestCard;
