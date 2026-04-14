import { useState, useEffect } from 'react';
import { getEvidenceByHearingId, uploadEvidence } from '../evidence.api';
import { ROLE } from '../../../constants/roles';
import toast from 'react-hot-toast';
import { Paperclip } from 'lucide-react';

const HearingEvidenceSection = ({ caseId, hearing, user }) => {
    const [evidenceList, setEvidenceList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const fetchEvidence = async () => {
        try {
            setLoading(true);
            const { data } = await getEvidenceByHearingId(hearing._id);
            setEvidenceList(data);
        } catch (err) {
            toast.error('Failed to load evidence for this hearing');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (hearing?._id) {
            fetchEvidence();
        }
    }, [hearing._id]);

    const handleUploadClick = () => {
        // Since we don't have AWS S3 connected yet, we'll simulate a basic mock upload for the UI flow.
        const mockFileUrl = `https://mock-s3-bucket.com/evidence-${Date.now()}.pdf`;

        if (!window.confirm('Simulate uploading an evidence PDF?')) return;

        submitEvidence(mockFileUrl);
    };

    const submitEvidence = async (fileUrl) => {
        try {
            setUploading(true);
            await uploadEvidence({
                caseId,
                hearingId: hearing._id,
                fileUrl
            });
            toast.success('Evidence uploaded successfully');
            fetchEvidence();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to upload evidence');
        } finally {
            setUploading(false);
        }
    };

    const canUpload = user?.role === ROLE.LAWYER && !hearing.isLocked && hearing.status !== 'COMPLETED';

    return (
        <div className="bg-gray-50 rounded-lg p-4 mt-4 border border-gray-100">
            <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-indigo-500" /> Evidence ({evidenceList.length})
                </h4>
                {canUpload && (
                    <button
                        onClick={handleUploadClick}
                        disabled={uploading}
                        className="text-xs font-medium bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 px-3 py-1.5 rounded-md transition disabled:opacity-50"
                    >
                        {uploading ? 'Uploading...' : 'Upload Evidence'}
                    </button>
                )}
            </div>

            {loading ? (
                <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
            ) : evidenceList.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No evidence uploaded for this hearing.</p>
            ) : (
                <div className="space-y-2">
                    {evidenceList.map(ev => (
                        <div key={ev._id} className="bg-white p-3 rounded-md border border-gray-100 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 text-indigo-500 rounded">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-800">
                                        Evidence File
                                        {ev.status === 'VERIFIED' && <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Verified</span>}
                                        {ev.status === 'REJECTED' && <span className="ml-2 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Rejected</span>}
                                    </p>
                                    <p className="text-[11px] text-gray-500 mt-0.5">
                                        By {ev.uploadedBy?.name || 'Unknown'} • {new Date(ev.uploadedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <a
                                href={ev.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800 px-3 py-1.5 rounded transition"
                            >
                                Download
                            </a>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HearingEvidenceSection;
