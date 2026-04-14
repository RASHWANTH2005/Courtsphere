import React, { useState, useEffect, useMemo } from 'react';
import LawyerTable from './LawyerTable';
import RequestLawyerModal from './RequestLawyerModal';
import { getLawyers, requestLawyer } from './lawyer.api';
import toast from 'react-hot-toast';
import { Scale } from 'lucide-react';

const LawyerSelectionSection = ({ caseData, userSide }) => {
    const [lawyers, setLawyers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSpecialization, setSelectedSpecialization] = useState('');

    // modal state
    const [selectedLawyer, setSelectedLawyer] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const fetchLawyers = async () => {
            try {
                setLoading(true);
                const { data } = await getLawyers();
                // To prevent re-requesting, maybe backend returns something, 
                // but client side we just track what we submit successfully in local state.
                setLawyers(data);
            } catch (err) {
                toast.error('Failed to load lawyers');
            } finally {
                setLoading(false);
            }
        };

        fetchLawyers();
    }, []);

    // Filter logic
    const filteredLawyers = useMemo(() => {
        // Determine the opposing lawyer's ID to filter them out
        const opposingLawyerId = userSide === 'DEFENDANT'
            ? caseData?.plaintiffLawyer?._id || caseData?.plaintiffLawyer
            : caseData?.defendantLawyer?._id || caseData?.defendantLawyer;

        return lawyers.filter(lawyer => {
            // Cannot hire the lawyer already representing the other side
            if (opposingLawyerId && lawyer._id === opposingLawyerId) {
                return false;
            }

            const matchesSearch = lawyer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                lawyer.specialization?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesSpec = selectedSpecialization ? lawyer.specialization === selectedSpecialization : true;
            return matchesSearch && matchesSpec;
        });
    }, [lawyers, searchTerm, selectedSpecialization, caseData, userSide]);

    // Unique specializations for dropdown
    const specializations = useMemo(() => {
        const specs = lawyers.map(l => l.specialization).filter(Boolean);
        return [...new Set(specs)];
    }, [lawyers]);

    const handleOpenModal = (lawyer) => {
        setSelectedLawyer(lawyer);
        setIsModalOpen(true);
    };

    const handleSubmitRequest = async (requestData) => {
        try {
            setActionLoading(true);
            await requestLawyer({
                ...requestData,
                caseId: caseData._id
            });
            toast.success('Lawyer requested successfully');

            // Mark as requested in UI
            setLawyers(prev => prev.map(l => l._id === requestData.lawyerId ? { ...l, requested: true } : l));
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit request');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-32 bg-gray-100 rounded"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Scale className="w-5 h-5 text-indigo-600" /> Request a Lawyer
            </h2>

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <input
                    type="text"
                    placeholder="Search by name or specialization..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
                <select
                    value={selectedSpecialization}
                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                    className="w-full sm:w-48 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                >
                    <option value="">All Specializations</option>
                    {specializations.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <LawyerTable
                lawyers={filteredLawyers}
                onRequest={handleOpenModal}
            />

            {/* Modal */}
            <RequestLawyerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                lawyer={selectedLawyer}
                side={userSide}
                onSubmit={handleSubmitRequest}
                loading={actionLoading}
            />
        </div>
    );
};

export default LawyerSelectionSection;
