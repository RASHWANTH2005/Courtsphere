import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const HearingLogsModal = ({ isOpen, onClose, hearing, isCourtUser, onSave, loading }) => {
    const [logs, setLogs] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLogs(hearing?.logs || '');
            // If it's a court user and there are no logs yet, default to editing mode
            // Otherwise, default to view mode
            setIsEditing(isCourtUser && !hearing?.logs);
        }
    }, [isOpen, hearing, isCourtUser]);

    if (!isOpen) return null;

    const handleSave = async () => {
        if (!logs.trim()) {
            return toast.error('Logs cannot be empty');
        }
        await onSave(logs);
        setIsEditing(false); // Switch to view mode after saving
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Hearing Logs
                    </h2>
                    <div className="flex items-center gap-3">
                        {isCourtUser && !isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="text-xs font-semibold px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 transition"
                            >
                                Edit Logs
                            </button>
                        )}
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition p-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 overflow-y-auto">
                    {isEditing ? (
                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                                Enter or update hearing logs:
                            </label>
                            <textarea
                                value={logs}
                                onChange={(e) => setLogs(e.target.value)}
                                rows={12}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-mono text-sm resize-y"
                                placeholder="Type log entries here..."
                                autoFocus
                            />
                        </div>
                    ) : (
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 min-h-[16rem]">
                            {logs ? (
                                <pre className="whitespace-pre-wrap font-mono text-sm text-gray-700 font-medium">
                                    {logs}
                                </pre>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 italic space-y-2 py-12">
                                    <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <p>No logs have been recorded for this hearing yet.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                    {isEditing ? (
                        <>
                            <button
                                onClick={() => {
                                    if (hearing?.logs) {
                                        setLogs(hearing.logs);
                                        setIsEditing(false);
                                    } else {
                                        onClose();
                                    }
                                }}
                                disabled={loading}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={loading || !logs.trim()}
                                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Save Logs'}
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={onClose}
                            className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-sm"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HearingLogsModal;
