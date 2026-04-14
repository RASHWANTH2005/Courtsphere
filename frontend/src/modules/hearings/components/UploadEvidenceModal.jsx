import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Paperclip } from 'lucide-react';

const UploadEvidenceModal = ({ isOpen, onClose, onUpload, loading, initialData }) => {
    const [formData, setFormData] = useState({
        tag: 'DOCUMENT',
        description: '',
        file: null
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                tag: initialData.tag || 'DOCUMENT',
                description: initialData.description || '',
                file: null
            });
        } else {
            setFormData({ tag: 'DOCUMENT', description: '', file: null });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({
                ...formData,
                file: file
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.file && !initialData) {
            return toast.error('Please select a file to upload');
        }
        if (!formData.description.trim()) {
            return toast.error('Please enter a description');
        }

        const data = new FormData();
        data.append('tag', formData.tag);
        data.append('description', formData.description);
        if (formData.file) {
            data.append('evidence', formData.file);
        }

        await onUpload(data);

        // Reset form on success
        setFormData({ tag: 'DOCUMENT', description: '', file: null });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    {/* <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Paperclip className="w-5 h-5 text-indigo-600" /> Upload Evidence
                    </h2> */}
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">

                    {/* Tag Dropdown */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Evidence Tag *</label>
                        <select
                            name="tag"
                            value={formData.tag}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white"
                        >
                            <option value="DOCUMENT">Document</option>
                            <option value="IMAGE">Image</option>
                            <option value="VIDEO">Video</option>
                            <option value="AUDIO">Audio</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows="3"
                            placeholder="Briefly describe what this evidence contains..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition resize-none"
                        ></textarea>
                    </div>

                    {/* File Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            File {initialData ? '(Leave empty to keep existing)' : '*'}
                        </label>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            accept=".pdf,.jpg,.jpeg,.png,.mp4,.mp3"
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition cursor-pointer"
                        />
                        {formData.file && (
                            <p className="mt-2 text-xs text-green-600 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                Selected: {formData.file.name}
                            </p>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="pt-4 flex gap-3 flex-row-reverse border-t border-gray-100">
                        <button
                            type="submit"
                            disabled={loading || (!formData.file && !initialData)}
                            className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        >
                            {loading ? (initialData ? 'Updating...' : 'Uploading...') : (initialData ? 'Update Evidence' : 'Upload Evidence')}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="bg-white text-gray-700 border border-gray-300 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UploadEvidenceModal;
