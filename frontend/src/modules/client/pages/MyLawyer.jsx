import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import toast from 'react-hot-toast';
import { Briefcase } from 'lucide-react';

const MyLawyer = () => {
    const [lawyers, setLawyers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLawyers = async () => {
            try {
                const { data } = await api.get('/client/lawyers');
                setLawyers(data);
            } catch (err) {
                toast.error('Failed to load lawyers');
            } finally {
                setLoading(false);
            }
        };

        fetchLawyers();
    }, []);

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
                <div className="h-20 bg-white rounded-xl shadow-sm border border-gray-100 p-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2].map(i => <div key={i} className="h-48 bg-white rounded-xl shadow-sm border border-gray-100"></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Briefcase className="w-6 h-6 text-indigo-600" /> My Lawyer
                </h1>
                <p className="text-sm text-gray-500 mt-1">View your assigned representation and communicate securely.</p>
            </div>

            {lawyers.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <p className="text-gray-500 font-medium">You don't have an assigned lawyer yet. Go to your case details to request representation.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {lawyers.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">{item.lawyer?.name || 'Unknown Lawyer'}</h3>
                                    <p className="text-sm text-indigo-600 font-medium">{item.lawyer?.specialization || 'Lawyer'}</p>
                                </div>
                                <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                                    Assigned
                                </span>
                            </div>

                            <div className="space-y-1.5 text-sm text-gray-600 mb-6 flex-1 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <p className="font-semibold text-gray-800 mb-2 border-b border-gray-200 pb-2">Representation Details</p>
                                <p><span className="font-medium text-gray-500 inline-block w-24">Case:</span> <span className="font-medium">{item.caseTitle}</span></p>
                                <p><span className="font-medium text-gray-500 inline-block w-24">Your Side:</span> {item.side}</p>
                                <p><span className="font-medium text-gray-500 inline-block w-24">Experience:</span> {item.lawyer?.experienceYears ? `${item.lawyer.experienceYears} Years` : 'N/A'}</p>
                                <p><span className="font-medium text-gray-500 inline-block w-24">Email:</span> {item.lawyer?.email || 'N/A'}</p>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    onClick={() => navigate(`/cases/${item.caseId}`)}
                                    className="text-sm font-semibold px-4 py-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 rounded-lg transition"
                                >
                                    View Case
                                </button>

                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyLawyer;
