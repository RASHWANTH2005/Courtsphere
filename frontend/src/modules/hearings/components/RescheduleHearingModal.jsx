import { useState, useEffect } from 'react';
import { rescheduleHearing } from '../hearing.api';
import toast from 'react-hot-toast';

const RescheduleHearingModal = ({ isOpen, onClose, hearing, onHearingRescheduled }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        hearingDate: ''
    });

    useEffect(() => {
        if (hearing) {
            // Format dates for datetime-local input safely
            const dateObj = new Date(hearing.hearingDate);
            const formattedDate = new Date(dateObj.getTime() - dateObj.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

            setFormData({
                hearingDate: formattedDate
            });
        }
    }, [hearing]);

    if (!isOpen || !hearing) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (new Date(formData.hearingDate) <= new Date()) {
            toast.error('Hearing date must be in the future.');
            return;
        }

        setLoading(true);
        try {
            await rescheduleHearing(hearing._id, formData);
            toast.success('Hearing rescheduled successfully');
            onHearingRescheduled();
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to reschedule hearing');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="bg-yellow-50 px-6 py-4 border-b border-yellow-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-yellow-800">Reschedule Hearing</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">New Date & Time *</label>
                            <input
                                type="datetime-local"
                                name="hearingDate"
                                required
                                value={formData.hearingDate}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                            />
                        </div>

                        <div className="pt-4 mt-6 flex items-center justify-end gap-3 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || hearing.status === 'COMPLETED'}
                                className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                {loading ? 'Updating...' : 'Reschedule Hearing'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RescheduleHearingModal;
