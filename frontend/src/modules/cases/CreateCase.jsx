import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCase, validateDefendantAadhaar } from '../../api/case.api';
import { useAuth } from '../../context/AuthContext';
import { ROLE } from '../../constants/roles';
import toast from 'react-hot-toast';

const CASE_TYPES = [
    { label: 'Civil', value: 'CIVIL' },
    { label: 'Criminal', value: 'CRIMINAL' },
    { label: 'Family', value: 'FAMILY' },
    { label: 'Consumer', value: 'CONSUMER' },
    { label: 'Labour', value: 'LABOUR' },
    { label: 'Constitutional', value: 'CONSTITUTIONAL' }
];

const CreateCase = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Aadhaar Validation State
    const [validatingAadhaar, setValidatingAadhaar] = useState(false);
    const [aadhaarValid, setAadhaarValid] = useState(null); // null = unseen, true = valid, false = invalid
    const [aadhaarMessage, setAadhaarMessage] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        caseType: 'CIVIL',
        caseSubType: '',
        defendantAadhaar: '',
        jurisdiction: '',
        isProBono: false
    });

    const isPolice = user?.role === ROLE.POLICE_STATION;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Reset validation on typing Aadhaar
        if (name === 'defendantAadhaar') {
            setAadhaarValid(null);
            setAadhaarMessage('');
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleAadhaarBlur = async () => {
        if (formData.defendantAadhaar.length !== 12) {
            setAadhaarValid(false);
            setAadhaarMessage('Aadhaar must be exactly 12 digits');
            return;
        }

        try {
            setValidatingAadhaar(true);
            const res = await validateDefendantAadhaar(formData.defendantAadhaar);
            setAadhaarValid(true);
            setAadhaarMessage(res.data.name ? `Verified: ${res.data.name}` : 'Defendant Verified');
        } catch (err) {
            setAadhaarValid(false);
            setAadhaarMessage(err.response?.data?.message || 'Invalid defendant Aadhaar');
        } finally {
            setValidatingAadhaar(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (aadhaarValid === false) {
            toast.error('Please fix validation errors before submitting');
            return;
        }

        setLoading(true);
        try {
            await createCase(formData);
            toast.success('Case filed successfully');
            navigate('/cases');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to file case');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">File New Case</h2>
                    <p className="text-sm text-gray-500 mt-1">Submit the initial details to register a new case.</p>
                </div>

                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Case Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. State vs. John Doe"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                                <textarea
                                    name="description"
                                    required
                                    rows="4"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Brief summary of the case..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Case Type *</label>
                                <select
                                    name="caseType"
                                    required
                                    value={formData.caseType}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                                >
                                    {CASE_TYPES.map(type => (
                                        <option key={type.value} value={type.value}>{type.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sub Type</label>
                                <input
                                    type="text"
                                    name="caseSubType"
                                    value={formData.caseSubType}
                                    onChange={handleChange}
                                    placeholder="e.g. Property Dispute"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between items-end mb-1">
                                    <label className="block text-sm font-medium text-gray-700">Defendant Aadhaar *</label>
                                    {validatingAadhaar && <span className="text-xs text-indigo-500 animate-pulse font-medium">Validating...</span>}
                                </div>
                                <input
                                    type="text"
                                    name="defendantAadhaar"
                                    required
                                    maxLength={12}
                                    value={formData.defendantAadhaar}
                                    onBlur={handleAadhaarBlur}
                                    onChange={(e) => handleChange({ target: { name: 'defendantAadhaar', value: e.target.value.replace(/\D/g, '') } })}
                                    placeholder="12-digit Aadhaar"
                                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none font-mono tracking-widest transition ${aadhaarValid === false
                                        ? 'border-red-300 focus:ring-2 focus:ring-red-500 bg-red-50'
                                        : aadhaarValid === true
                                            ? 'border-green-300 focus:ring-2 focus:ring-green-500 bg-green-50'
                                            : 'border-gray-300 focus:ring-2 focus:ring-indigo-500'
                                        }`}
                                />
                                {aadhaarMessage && (
                                    <p className={`mt-1.5 text-xs font-medium ${aadhaarValid ? 'text-green-600' : 'text-red-600'}`}>
                                        {aadhaarValid ? '✓ ' : '⚠ '} {aadhaarMessage}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Jurisdiction *</label>
                                <input
                                    type="text"
                                    name="jurisdiction"
                                    required
                                    value={formData.jurisdiction}
                                    onChange={handleChange}
                                    placeholder="e.g. Delhi High Court"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                />
                            </div>

                            {/* Only police can toggle pro bono when filing a case directly */}
                            {isPolice && (
                                <div className="md:col-span-2 flex items-center mt-2 p-4 bg-blue-50/50 rounded-lg border border-blue-100">
                                    <input
                                        type="checkbox"
                                        id="isProBono"
                                        name="isProBono"
                                        checked={formData.isProBono}
                                        onChange={handleChange}
                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                                    />
                                    <label htmlFor="isProBono" className="ml-2 block text-sm text-gray-700 font-medium cursor-pointer">
                                        Mark as Pro Bono Case (No Court Fees)
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className="pt-6 mt-6 flex items-center justify-end gap-3 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => navigate('/cases')}
                                className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || aadhaarValid === false || validatingAadhaar}
                                className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition"
                            >
                                {loading ? 'Submitting...' : 'Register Case'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateCase;
