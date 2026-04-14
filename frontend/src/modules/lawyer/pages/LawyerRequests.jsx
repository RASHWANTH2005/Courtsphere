import React, { useState, useEffect, useMemo } from 'react';
import LawyerRequestCard from '../components/LawyerRequestCard';
import api from '../../../api/axios';
import toast from 'react-hot-toast';

const LawyerRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [filter, setFilter] = useState('PENDING'); // 'ALL', 'PENDING', 'ACCEPTED', 'REJECTED'

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/lawyer-requests/mine');
            setRequests(data);
        } catch (err) {
            toast.error('Failed to load lawyer requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (requestId) => {
        try {
            setActionLoadingId(requestId);
            await api.patch(`/lawyer-requests/${requestId}/accept`);
            toast.success('Request accepted successfully');

            // Re-fetch to guarantee side assignment validations
            fetchRequests();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to accept request');
        } finally {
            setActionLoadingId(null);
        }
    };

    const handleReject = async (requestId) => {
        try {
            setActionLoadingId(requestId);
            await api.patch(`/lawyer-requests/${requestId}/reject`);
            toast.success('Request rejected');

            // Re-fetch or local update
            setRequests(prev => prev.map(req =>
                req._id === requestId ? { ...req, status: 'REJECTED' } : req
            ));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to reject request');
        } finally {
            setActionLoadingId(null);
        }
    };

    const filteredRequests = useMemo(() => {
        if (filter === 'ALL') return requests;
        return requests.filter(req => req.status === filter);
    }, [requests, filter]);

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Lawyer Requests</h1>
                    <p className="text-sm text-gray-500 mt-1">Review and respond to case representation requests.</p>
                </div>
                <div className="flex bg-gray-100 rounded-lg p-1 border border-gray-200/50">
                    {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition ${filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {f === 'ALL' ? 'Show All' : f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    [1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse h-48 w-full">
                            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                            <div className="h-10 bg-gray-100 rounded w-full mb-2"></div>
                            <div className="h-10 bg-gray-100 rounded w-full mb-2"></div>
                        </div>
                    ))
                ) : filteredRequests.length > 0 ? (
                    filteredRequests.map(request => (
                        <LawyerRequestCard
                            key={request._id}
                            request={request}
                            onAccept={handleAccept}
                            onReject={handleReject}
                            loadingActionId={actionLoadingId}
                        />
                    ))
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-50 text-gray-400 mb-4">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No requests found</h3>
                        <p className="text-gray-500 text-sm">You don't have any {filter.toLowerCase()} requests at the moment.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LawyerRequests;
