import { useState, useEffect, useCallback } from 'react';
import { getEvidenceByHearingId, uploadEvidence, deleteEvidence, updateEvidence } from '../evidence.api';
import { ROLE } from '../../../constants/roles';
import toast from 'react-hot-toast';
import EvidenceItem from './EvidenceItem';
import UploadEvidenceModal from './UploadEvidenceModal';
import { Paperclip } from 'lucide-react';

const EvidenceList = ({ caseId, hearing, user }) => {
    const [evidenceList, setEvidenceList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedEvidence, setSelectedEvidence] = useState(null);

    const fetchEvidence = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await getEvidenceByHearingId(hearing._id);
            setEvidenceList(data);
        } catch (err) {
            toast.error('Failed to load evidence for this hearing');
        } finally {
            setLoading(false);
        }
    }, [hearing._id]);

    useEffect(() => {
        if (hearing?._id) {
            fetchEvidence();
        }
    }, [fetchEvidence, hearing._id]);

    const handleUpload = async (formData) => {
        try {
            setUploading(true);

            if (selectedEvidence) {
                await updateEvidence(selectedEvidence._id, formData);
                toast.success('Evidence updated successfully');
            } else {
                formData.append('caseId', caseId);
                formData.append('hearingId', hearing._id);
                await uploadEvidence(formData);
                toast.success('Evidence uploaded successfully');
            }

            setIsUploadModalOpen(false);
            setSelectedEvidence(null);
            fetchEvidence();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to process evidence');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (evidenceId) => {
        if (!window.confirm('Are you sure you want to delete this evidence?')) return;
        try {
            await deleteEvidence(evidenceId);
            toast.success('Evidence deleted');
            fetchEvidence();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete evidence');
        }
    };

    const canUpload = (user?.role === ROLE.LAWYER || user?.role === ROLE.CLIENT) && !hearing.isLocked && hearing.status !== 'COMPLETED';

    return (
        <div className="bg-gray-50 rounded-lg p-4 mt-4 border border-gray-100 shadow-sm relative transition-opacity duration-300">
            <div className="flex justify-between items-center mb-4">
                <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-indigo-500" /> Evidence ({evidenceList.length})
                </h4>
                {canUpload && (
                    <button
                        onClick={(e) => { e.stopPropagation(); setSelectedEvidence(null); setIsUploadModalOpen(true); }}
                        className="text-xs font-bold uppercase tracking-wider bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 px-4 py-2 rounded-md transition disabled:opacity-50 shadow-sm"
                    >
                        + Upload Evidence
                    </button>
                )}
            </div>

            {loading ? (
                <div className="animate-pulse bg-gray-200 h-16 rounded-md"></div>
            ) : evidenceList.length === 0 ? (
                <p className="text-sm text-gray-400 italic py-4 text-center bg-white rounded-lg border border-dashed border-gray-200">
                    No evidence uploaded for this hearing.
                </p>
            ) : (
                <div className="space-y-3">
                    {evidenceList.map(ev => (
                        <div key={ev._id} onClick={(e) => e.stopPropagation()}>
                            <EvidenceItem
                                evidence={ev}
                                user={user}
                                onDelete={handleDelete}
                                onUpdate={(evidence) => {
                                    setSelectedEvidence(evidence);
                                    setIsUploadModalOpen(true);
                                }}
                            />
                        </div>
                    ))}
                </div>
            )}

            <div onClick={(e) => e.stopPropagation()}>
                <UploadEvidenceModal
                    isOpen={isUploadModalOpen}
                    onClose={() => { setIsUploadModalOpen(false); setSelectedEvidence(null); }}
                    onUpload={handleUpload}
                    loading={uploading}
                    initialData={selectedEvidence}
                />
            </div>
        </div>
    );
};

export default EvidenceList;
