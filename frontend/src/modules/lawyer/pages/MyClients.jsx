import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import toast from 'react-hot-toast';
import { Users } from 'lucide-react';

const MyClients = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const { data } = await api.get('/lawyer/clients');
                setClients(data);
            } catch (err) {
                toast.error('Failed to load clients');
            } finally {
                setLoading(false);
            }
        };

        fetchClients();
    }, []);

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
                <div className="h-20 bg-white rounded-xl shadow-sm border border-gray-100 p-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white rounded-xl shadow-sm border border-gray-100"></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Users className="w-6 h-6 text-indigo-600" /> My Clients
                </h1>
                <p className="text-sm text-gray-500 mt-1">Manage and communicate with clients you represent.</p>
            </div>

            {clients.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <p className="text-gray-500 font-medium">You don't have any assigned clients yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {clients.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition">
                            <h3 className="text-lg font-bold text-gray-800 mb-1">{item.client?.name || 'Unknown Client'}</h3>
                            <p className="text-xs text-indigo-600 font-bold mb-4 uppercase tracking-wider">{item.side}</p>

                            <div className="space-y-1.5 text-sm text-gray-600 mb-6 flex-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                <p className="font-semibold text-gray-800 line-clamp-1">{item.caseTitle}</p>
                                <p><span className="font-medium text-gray-500">Case ID:</span> {item.caseId}</p>
                                <p><span className="font-medium text-gray-500">Status:</span> {item.caseStatus}</p>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-gray-100 gap-3">
                                <button
                                    onClick={() => navigate(`/cases/${item.caseId}`)}
                                    className="flex-1 text-sm font-semibold px-4 py-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 rounded-lg transition"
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

export default MyClients;
