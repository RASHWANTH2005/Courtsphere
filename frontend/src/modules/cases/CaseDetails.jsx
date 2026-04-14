import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getCaseById, fileAppeal, acknowledgeCase, updateCaseStatus } from '../../api/case.api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from './components/StatusBadge';
import ActionCard from './components/ActionCard';
import useCasePermissions from './hooks/useCasePermissions';
import HearingTimeline from '../hearings/components/HearingTimeline';
import ScheduleHearingModal from '../hearings/components/ScheduleHearingModal';
import LawyerSelectionSection from '../lawyers/LawyerSelectionSection';
import CreateInvoiceModal from '../finance/components/CreateInvoiceModal';
import { ROLE } from '../../constants/roles';
import toast from 'react-hot-toast';
import { CheckCircle, Lock, Calendar, ReceiptText, Scale, Briefcase } from 'lucide-react';

const CaseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [caseData, setCaseData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

    useEffect(() => {
        const abortController = new AbortController();

        const fetchCase = async () => {
            try {
                setLoading(true);
                const { data } = await getCaseById(id, { signal: abortController.signal });
                setCaseData(data);
            } catch (err) {
                if (err.name === 'CanceledError') return;
                setError(err.response?.data?.message || 'Failed to structural load case details.');
                toast.error('Failed to load case details');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCase();
        }

        return () => abortController.abort();
    }, [id]);

    const handleAppeal = async () => {
        if (!window.confirm('Are you sure you want to file an appeal for this closed case?')) return;

        try {
            setActionLoading(true);
            const response = await fileAppeal(id, { appealJustification: 'Appeal requested by client' });
            toast.success('Appeal filed successfully!');
            navigate(`/cases/${response.data._id}`, { replace: true });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to file appeal.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleAcknowledge = async () => {
        try {
            setActionLoading(true);
            await acknowledgeCase(id);
            const { data } = await getCaseById(id);
            setCaseData(data);
            toast.success('Case acknowledged & active');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to acknowledge case');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCloseCase = async () => {
        if (!window.confirm('Are you sure you want to close this case?')) return;
        try {
            setActionLoading(true);
            await updateCaseStatus(id, 'CLOSED');
            const { data } = await getCaseById(id);
            setCaseData(data);
            toast.success('Case closed successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to close case');
        } finally {
            setActionLoading(false);
        }
    };

    // Use the extracted permissions hook
    const {
        canScheduleHearing,
        canUploadEvidence,
        canFileAppeal,
        canAcknowledge,
        canCloseCase,
        canCreateInvoice
    } = useCasePermissions(caseData, user);

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col gap-6 animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                <div className="grid grid-cols-4 gap-4 mt-4">
                    <div className="h-16 bg-gray-100 rounded"></div>
                    <div className="h-16 bg-gray-100 rounded"></div>
                    <div className="h-16 bg-gray-100 rounded"></div>
                    <div className="h-16 bg-gray-100 rounded"></div>
                </div>
            </div>
        );
    }

    if (error || !caseData) {
        return (
            <div className="bg-red-50 text-red-600 rounded-xl p-6 text-center shadow-sm">
                <p className="font-medium">{error || 'Case not found'}</p>
                <Link to="/cases" className="mt-4 inline-block text-indigo-600 hover:underline">
                    &larr; Back to Cases
                </Link>
            </div>
        );
    }

    // Determine lawyer request eligibility
    const isClient = user?.role === ROLE.CLIENT;
    const isPendingOrActive = caseData.status === 'PENDING_ACK' || caseData.status === 'ACTIVE';

    // Auth context might store user id as `user.id` or `user._id`
    const userId = user?._id || user?.id;
    const isPlaintiff = caseData.plaintiff?._id === userId || caseData.plaintiff === userId;
    const isDefendant = caseData.defendant?._id === userId || caseData.defendant === userId;

    let userSide = null;
    let needsLawyer = false;
    let assignedLawyer = null;

    if (isClient && isPendingOrActive) {
        if (isPlaintiff) {
            userSide = 'PLAINTIFF';
            if (!caseData.plaintiffLawyer) {
                needsLawyer = true;
            } else {
                assignedLawyer = caseData.plaintiffLawyer;
            }
        } else if (isDefendant) {
            userSide = 'DEFENDANT';
            if (!caseData.defendantLawyer) {
                needsLawyer = true;
            } else {
                assignedLawyer = caseData.defendantLawyer;
            }
        }
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            {/* Header Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-bold text-gray-800">{caseData.title}</h1>
                            {caseData.isProBono && (
                                <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">
                                    Pro Bono
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-500 font-mono">ID: {caseData._id}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={caseData.status} />
                        {caseData.status === 'APPEALED' && caseData.parentCaseId && (
                            <Link to={`/cases/${caseData.parentCaseId}`} className="text-xs text-indigo-600 hover:underline font-medium">
                                View Original Case
                            </Link>
                        )}
                        {caseData.isAppeal && (
                            <span className="text-xs text-purple-600 font-bold uppercase tracking-wider bg-purple-50 px-2 py-1 rounded">
                                Appeal Case
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6 pt-6 border-t border-gray-100">
                    <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Case Type</p>
                        <p className="font-medium text-gray-800">{caseData.caseType}</p>
                        <p className="text-sm text-gray-500 mt-0.5">{caseData.caseSubType}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Jurisdiction</p>
                        <p className="font-medium text-gray-800">{caseData.jurisdiction}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Plaintiff</p>
                        <p className="font-medium text-gray-800">{caseData.plaintiff?.name || 'Unknown'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Defendant</p>
                        <p className="font-medium text-gray-800">{caseData.defendant?.name || 'Unknown'}</p>
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Description</p>
                    <p className="text-gray-700 text-sm whitespace-pre-wrap">{caseData.description}</p>
                </div>
            </div>

            {/* Action Panel (Lifecycle aware) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {canAcknowledge && (
                    <ActionCard
                        icon={<CheckCircle className="w-6 h-6 mx-auto" />}
                        title="Acknowledge Case"
                        color="green"
                        onClick={handleAcknowledge}
                        disabled={actionLoading}
                    />
                )}

                {canCloseCase && (
                    <ActionCard
                        icon={<Lock className="w-6 h-6 mx-auto" />}
                        title="Mark as Closed"
                        color="gray"
                        onClick={handleCloseCase}
                        disabled={actionLoading}
                    />
                )}

                {canScheduleHearing && (
                    <ActionCard
                        icon={<Calendar className="w-6 h-6 mx-auto" />}
                        title="Schedule Hearing"
                        color="indigo"
                        onClick={() => setIsScheduleOpen(true)}
                    />
                )}

                {canCreateInvoice && (
                    <ActionCard
                        icon={<ReceiptText className="w-6 h-6 mx-auto" />}
                        title="Create Invoice"
                        color="green"
                        onClick={() => setIsInvoiceModalOpen(true)}
                    />
                )}

                {/* {canUploadEvidence && (
                    <ActionCard
                        icon="📎"
                        title="Upload Evidence"
                        color="blue"
                        onClick={() => toast('Evidence Module Coming Soon', { icon: '🚧' })}
                    />
                )} */}

                {canFileAppeal && (
                    <ActionCard
                        icon={<Scale className="w-6 h-6 mx-auto" />}
                        title={actionLoading ? 'Filing Appeal...' : 'File Appeal'}
                        color="red"
                        onClick={handleAppeal}
                        disabled={actionLoading}
                    />
                )}

                {/* Fallback empty view if no actions available
                {!canScheduleHearing && !canUploadEvidence && !canFileAppeal && !canAcknowledge && !canCloseCase && (
                    <div className="col-span-full bg-white rounded-xl border border-gray-100 p-4 text-center text-sm text-gray-500 shadow-sm">
                        No primary actions available for your role at this case status.
                    </div>
                )} */}
            </div>

            <ScheduleHearingModal
                isOpen={isScheduleOpen}
                onClose={() => setIsScheduleOpen(false)}
                caseId={id}
                onHearingScheduled={() => {
                    // Refetch the data if needed
                }}
            />

            <CreateInvoiceModal
                isOpen={isInvoiceModalOpen}
                onClose={() => setIsInvoiceModalOpen(false)}
                caseId={id}
                userSide={(caseData.plaintiffLawyer == (user?._id || user?.id) || caseData.plaintiffLawyer?._id == (user?._id || user?.id)) ? 'PLAINTIFF' : 'DEFENDANT'}
                onInvoiceCreated={() => {
                    // Refetch data or notify if needed
                }}
            />

            {/* Assigned Lawyer Section */}
            {assignedLawyer && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-indigo-600" /> Assigned Lawyer
                    </h2>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <div>
                            <p className="font-bold text-gray-800 text-lg">{assignedLawyer.name || 'Lawyer Name'}</p>
                            <div className="text-sm text-gray-600 mt-1 space-y-1">
                                <p><span className="font-medium text-gray-500 w-24 inline-block">Specialization:</span> {assignedLawyer.specialization || 'General Practice'}</p>
                                <p><span className="font-medium text-gray-500 w-24 inline-block">Experience:</span> {assignedLawyer.experienceYears ? `${assignedLawyer.experienceYears} Years` : 'N/A'}</p>
                                <p><span className="font-medium text-gray-500 w-24 inline-block">Email:</span> {assignedLawyer.email || 'N/A'}</p>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* Lawyer Selection Section */}
            {needsLawyer && userSide && (
                <div className="mb-6">
                    <LawyerSelectionSection caseData={caseData} userSide={userSide} />
                </div>
            )}

            {/* Hearings Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="border-b border-gray-100 flex overflow-x-auto">
                    <div className="px-6 py-3 text-sm font-semibold whitespace-nowrap transition text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50">
                        Hearings
                    </div>
                </div>

                <div className="p-6 min-h-[300px]">
                    <HearingTimeline caseId={id} caseStatus={caseData.status} user={user} />
                </div>
            </div>

        </div>
    );
};

export default CaseDetails;
