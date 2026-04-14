import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import toast from 'react-hot-toast';
import { ClipboardList } from 'lucide-react';

const StatusBadge = ({ status }) => {
    const map = {
        PENDING_ACK: { label: 'Pending', cls: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
        ACTIVE: { label: 'Active', cls: 'bg-green-50 text-green-700 border-green-200' },
        CLOSED: { label: 'Closed', cls: 'bg-gray-50 text-gray-600 border-gray-200' },
    };
    const { label, cls } = map[status] || { label: status, cls: 'bg-gray-50 text-gray-600 border-gray-200' };
    return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cls}`}>{label}</span>;
};

const MyProBonoCases = () => {
    const navigate = useNavigate();
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/cases');
                const all = Array.isArray(data) ? data : (data.cases || []);
                // Filter to only pro bono cases assigned to this lawyer
                setCases(all.filter((c) => c.isProBono));
            } catch {
                toast.error('Failed to load your pro bono cases');
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                        <ClipboardList className="w-4 h-4 text-indigo-600" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900">My Pro Bono Cases</h1>
                </div>
                <p className="text-sm text-gray-500 ml-11">
                    Cases you have volunteered for. Use the chat widget to communicate with the police station.
                </p>
            </div>

            {cases.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <p className="text-base font-semibold text-gray-700">No pro bono cases yet</p>
                    <p className="text-sm text-gray-400 mt-1 mb-4">Head to <strong>Available Pro Bono</strong> to claim your first case.</p>
                    <button
                        onClick={() => navigate('/lawyer/probono/available')}
                        className="text-sm font-semibold px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-sm"
                    >
                        Browse Available Cases
                    </button>
                </div>
            ) : (
                <div className="grid gap-4">
                    {cases.map((c) => {
                        const policeStation = c.plaintiff?.name || 'Police Station';
                        return (
                            <div
                                key={c._id}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                            <h2 className="text-base font-bold text-gray-900 truncate">{c.title}</h2>
                                            <StatusBadge status={c.status} />
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                                                PRO BONO
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{c.description}</p>

                                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                {c.jurisdiction}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                </svg>
                                                Police Station: <span className="font-semibold text-gray-700">{policeStation}</span>
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                                </svg>
                                                {c.caseType}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <button
                                            onClick={() => navigate(`/cases/${c._id}`)}
                                            className="text-xs font-semibold px-4 py-2 bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 rounded-lg transition"
                                        >
                                            View Case
                                        </button>
                                        {/* <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                            </svg>
                                            Chat via widget ↘
                                        </div> */}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyProBonoCases;
