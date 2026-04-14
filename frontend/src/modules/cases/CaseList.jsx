import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCases } from '../../api/case.api';
import { useAuth } from '../../context/AuthContext';
import { ROLE } from '../../constants/roles';
import StatusBadge from './components/StatusBadge';
import toast from 'react-hot-toast';

const CaseList = () => {
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const abortController = new AbortController();

        const fetchCases = async () => {
            try {
                setLoading(true);
                const { data } = await getCases({ signal: abortController.signal });
                setCases(data);
            } catch (err) {
                if (err.name === 'CanceledError') return;
                setError('Failed to fetch cases. Please try again.');
                toast.error('Failed to load cases');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchCases();
        }

        return () => abortController.abort();
    }, [user]);

    const canCreateCase = [ROLE.CLIENT, ROLE.POLICE_STATION].includes(user?.role);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">Cases</h2>
                {canCreateCase && (
                    <button
                        onClick={() => navigate('/cases/new')}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
                    >
                        + File New Case
                    </button>
                )}
            </div>

            {loading && (
                <div className="space-y-4 py-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse flex space-x-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="flex-1 space-y-3 py-1">
                                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/6"></div>
                            </div>
                            <div className="h-6 bg-gray-200 rounded-full w-20 self-center"></div>
                            <div className="h-4 bg-gray-200 rounded w-16 self-center"></div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && error && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-5 py-4 text-sm">
                    {error}
                </div>
            )}

            {!loading && !error && cases.length === 0 && (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p className="text-sm">No cases found.</p>
                </div>
            )}

            {!loading && !error && cases.length > 0 && (
                <div className="grid gap-4">
                    {cases.map((c) => (
                        <div
                            key={c._id}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                        <h2 className="text-base font-bold text-gray-900 truncate">{c.title}</h2>
                                        <StatusBadge status={c.status} />
                                        {c.isProBono && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                                                PRO BONO
                                            </span>
                                        )}
                                    </div>

                                    {c.description && (
                                        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{c.description}</p>
                                    )}

                                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 mt-2">
                                        <span className="flex items-center gap-1 font-mono text-gray-400">
                                            #{c._id.slice(-6)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {c.jurisdiction}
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
                                        className="text-xs font-semibold px-5 py-2.5 bg-gray-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-50 hover:border-indigo-200 rounded-lg transition"
                                    >
                                        View Details &rarr;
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

export default CaseList;
