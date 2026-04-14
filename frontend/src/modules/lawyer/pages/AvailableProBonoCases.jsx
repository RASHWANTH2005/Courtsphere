import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import toast from 'react-hot-toast';
import { Scale } from 'lucide-react';

const CaseTypeBadge = ({ type }) => {
    const colors = {
        CIVIL: 'bg-blue-50 text-blue-700 border-blue-200',
        CRIMINAL: 'bg-red-50 text-red-700 border-red-200',
        FAMILY: 'bg-pink-50 text-pink-700 border-pink-200',
        PROPERTY: 'bg-amber-50 text-amber-700 border-amber-200',
    };
    return (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${colors[type] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
            {type}
        </span>
    );
};

const AvailableProBonoCases = () => {
    const navigate = useNavigate();
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [claiming, setClaiming] = useState(null); // caseId being claimed

    useEffect(() => {
        const fetchCases = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/cases/probono/available');
                setCases(Array.isArray(data) ? data : []);
            } catch (err) {
                toast.error('Failed to load pro bono cases');
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, []);

    const handleClaim = async (caseId) => {
        try {
            setClaiming(caseId);
            await api.post(`/cases/${caseId}/claim-probono`);
            toast.success('Case claimed successfully! You can now chat with the police station.');
            // Remove from list
            setCases((prev) => prev.filter((c) => c._id !== caseId));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to claim case');
        } finally {
            setClaiming(null);
        }
    };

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
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                        <Scale className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900">Available Pro Bono Cases</h1>
                </div>
                <p className="text-sm text-gray-500 ml-11">
                    Cases filed by police stations needing legal representation. Claim a case to get started.
                </p>
            </div>

            {cases.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                    <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-base font-semibold text-gray-700">No cases available right now</p>
                    <p className="text-sm text-gray-400 mt-1">All pro bono cases have been claimed. Check back later.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {cases.map((c) => (
                        <div
                            key={c._id}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    {/* Title row */}
                                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                                        <h2 className="text-base font-bold text-gray-900 truncate">{c.title}</h2>
                                        <CaseTypeBadge type={c.caseType} />
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                                            PRO BONO
                                        </span>
                                    </div>

                                    {/* Description */}
                                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">{c.description}</p>

                                    {/* Meta */}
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
                                            Filed by: <span className="font-semibold text-gray-700">{c.plaintiff?.name || c.createdBy?.name || 'Police Station'}</span>
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-2 shrink-0">
                                    <button
                                        onClick={() => navigate(`/cases/${c._id}`)}
                                        className="text-xs font-semibold px-4 py-2 bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 rounded-lg transition"
                                    >
                                        View Details
                                    </button>
                                    <button
                                        onClick={() => handleClaim(c._id)}
                                        disabled={claiming === c._id}
                                        className="text-xs font-semibold px-4 py-2 bg-emerald-600 text-white border border-emerald-700 hover:bg-emerald-700 rounded-lg transition shadow-sm disabled:opacity-60 flex items-center gap-1.5"
                                    >
                                        {claiming === c._id ? (
                                            <>
                                                <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                                Claiming…
                                            </>
                                        ) : (
                                            <><Scale className="w-4 h-4" /> Claim Case</>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AvailableProBonoCases;
