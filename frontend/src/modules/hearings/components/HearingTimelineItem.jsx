import { useState } from 'react';
import HearingStatusBadge from './HearingStatusBadge';
import { updateHearingStatus, lockHearing, updateHearingLogs, deleteHearing } from '../hearing.api';
import toast from 'react-hot-toast';
import { ROLE } from '../../../constants/roles';
import EvidenceList from './EvidenceList';
import LockHearingButton from './LockHearingButton';
import DeleteHearingButton from './DeleteHearingButton';
import HearingLogsModal from './HearingLogsModal';
import { Lock, Construction } from 'lucide-react';

const HearingTimelineItem = ({ hearing, index, canManageHearings, onUpdate, isExpanded, onToggle, user }) => {
    const [updating, setUpdating] = useState(false);
    const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);

    const isPast = new Date(hearing.hearingDate) < new Date();
    const isCompleted = hearing.status === 'COMPLETED';
    const isOverdue = isPast && hearing.status === 'SCHEDULED';

    // Style determination
    const nodeBg = isCompleted ? 'bg-gray-50 border-gray-100' : (isOverdue ? 'bg-yellow-50/30 border-yellow-200' : 'bg-white border-gray-200');
    const borderHighlight = !isPast && !isCompleted ? 'border-indigo-400' : 'border-gray-200';

    // Node Color mapped from spec
    let dotColor = 'bg-gray-400';
    if (hearing.status === 'COMPLETED') dotColor = 'bg-green-500';
    else if (hearing.status === 'SCHEDULED' && !isPast) dotColor = 'bg-indigo-500';
    else if (hearing.status === 'ADJOURNED') dotColor = 'bg-yellow-400';
    else if (hearing.status === 'CANCELLED') dotColor = 'bg-red-500';

    const formattedDate = new Date(hearing.hearingDate).toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });
    const formattedTime = new Date(hearing.hearingDate).toLocaleTimeString('en-US', {
        hour: 'numeric', minute: '2-digit', hour12: true
    });

    const handleStatusUpdate = async (e, newStatus) => {
        e.stopPropagation();
        if (!window.confirm(`Are you sure you want to mark this hearing as ${newStatus}?`)) return;

        try {
            setUpdating(true);
            await updateHearingStatus(hearing._id, newStatus);
            toast.success(`Hearing marked as ${newStatus}`);
            onUpdate();
        } catch (err) {
            toast.error('Failed to update hearing status');
        } finally {
            setUpdating(false);
        }
    };

    const handleLockHearing = async () => {
        try {
            setUpdating(true);
            await lockHearing(hearing._id);
            toast.success('Hearing locked successfully');
            onUpdate();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to lock hearing');
        } finally {
            setUpdating(false);
        }
    };

    const handleDeleteHearing = async () => {
        try {
            setUpdating(true);
            await deleteHearing(hearing._id);
            toast.success('Hearing deleted successfully');
            onUpdate();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete hearing');
        } finally {
            setUpdating(false);
        }
    };

    const handleSaveLogs = async (logs) => {
        try {
            setUpdating(true);
            await updateHearingLogs(hearing._id, logs);
            toast.success('Hearing logs saved successfully');
            onUpdate();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save hearing logs');
        } finally {
            setUpdating(false);
        }
    };

    const isEven = index % 2 === 0;

    return (
        <>
            <div className="relative w-full flex flex-col md:flex-row items-start justify-between group px-4 md:px-0">

                {/* Center Node Indicator (Mobile overrides absolute left mapping) */}
                <div className={`absolute top-6 left-6 md:left-1/2 md:transform md:-translate-x-1/2 w-5 h-5 rounded-full border-4 border-white shadow-sm z-10 flex items-center justify-center ${dotColor}`}>
                    {hearing.isLocked && (
                        <span className="absolute -top-6 bg-gray-800 text-white text-[10px] px-2 py-0.5 rounded shadow whitespace-nowrap hidden md:flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Locked
                        </span>
                    )}
                </div>

                {/* Alternating Layout Structure */}

                {/* LEFT SIDE: Card if Even, Date if Odd */}
                <div className={`w-full md:w-1/2 ${isEven ? 'md:pr-12' : 'md:pr-12'} pl-12 md:pl-0 flex ${isEven ? 'md:justify-end' : 'md:justify-end items-center mt-5 md:mt-0'} pt-0 md:pt-0`}>
                    {isEven ? (
                        <div className="w-full max-w-md w-full relative">
                            {/* Right-pointing arrow for left card */}
                            <div className={`hidden md:block absolute top-[1.375rem] -right-[0.45rem] w-4 h-4 bg-white border-t border-r ${borderHighlight} transform rotate-45 z-0`}></div>

                            <div className="relative z-10">
                                <TimelineCardContent
                                    hearing={hearing}
                                    formattedTime={formattedTime}
                                    nodeBg={nodeBg}
                                    borderHighlight={borderHighlight}
                                    isExpanded={isExpanded}
                                    onToggle={onToggle}
                                    handleStatusUpdate={handleStatusUpdate}
                                    handleLockHearing={handleLockHearing}
                                    handleDeleteHearing={handleDeleteHearing}
                                    handleSaveLogs={handleSaveLogs}
                                    setIsLogsModalOpen={setIsLogsModalOpen}
                                    canManageHearings={canManageHearings}
                                    updating={updating}
                                    isCompleted={isCompleted}
                                    user={user}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="hidden md:flex w-full justify-end items-center h-[4.5rem]">
                            <span className="text-gray-600 font-medium text-lg pt-1">{formattedDate}</span>
                        </div>
                    )}
                </div>

                {/* RIGHT SIDE: Date if Even, Card if Odd */}
                <div className={`w-full md:w-1/2 ${!isEven ? 'md:pl-12 mt-4 md:mt-0' : 'md:pl-12'} pl-12 md:pl-0 flex ${!isEven ? 'md:justify-start' : 'md:justify-start items-center'} pt-0 md:pt-0`}>
                    {isEven ? (
                        <div className="hidden md:flex w-full justify-start items-center h-[4.5rem]">
                            <span className="text-gray-600 font-medium text-lg pt-1 text-left w-full pl-4">{formattedDate}</span>
                        </div>
                    ) : (
                        <div className="w-full max-w-md w-full relative">
                            {/* Left-pointing arrow for right card */}
                            <div className={`hidden md:block absolute top-[1.375rem] -left-[0.45rem] w-4 h-4 bg-white border-b border-l ${borderHighlight} transform rotate-45 z-0`}></div>

                            <div className="relative z-10">
                                <TimelineCardContent
                                    hearing={hearing}
                                    formattedTime={formattedTime}
                                    nodeBg={nodeBg}
                                    borderHighlight={borderHighlight}
                                    isExpanded={isExpanded}
                                    onToggle={onToggle}
                                    handleStatusUpdate={handleStatusUpdate}
                                    handleLockHearing={handleLockHearing}
                                    handleDeleteHearing={handleDeleteHearing}
                                    handleSaveLogs={handleSaveLogs}
                                    setIsLogsModalOpen={setIsLogsModalOpen}
                                    canManageHearings={canManageHearings}
                                    updating={updating}
                                    isCompleted={isCompleted}
                                    user={user}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Logs Modal (Root level rendering) */}
            <HearingLogsModal
                isOpen={isLogsModalOpen}
                onClose={() => setIsLogsModalOpen(false)}
                hearing={hearing}
                isCourtUser={user?.role === ROLE.COURT_USER && !hearing.isLocked}
                onSave={handleSaveLogs}
                loading={updating}
            />
        </>
    );
};

// Extracted inner card content to avoid duplication in Left/Right split
const TimelineCardContent = ({ hearing, formattedTime, nodeBg, borderHighlight, isExpanded, onToggle, handleStatusUpdate, handleLockHearing, handleDeleteHearing, handleSaveLogs, setIsLogsModalOpen, canManageHearings, updating, isCompleted, user }) => {
    return (
        <div
            className={`w-full bg-white rounded-xl shadow-sm border ${borderHighlight} ${nodeBg} p-6 transition-all duration-300 cursor-pointer hover:shadow-md h-full`}
            onClick={onToggle}
        >
            {/* Header Section */}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-800 flex flex-wrap gap-2 items-center">
                        Hearing Details
                        <span className="md:hidden text-sm font-normal text-gray-500 whitespace-nowrap">
                            {new Date(hearing.hearingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                    </h3>
                    <p className="text-sm font-medium text-gray-500 mt-1">{formattedTime}</p>
                </div>
                <div className="flex items-center gap-2">
                    {hearing.isLocked && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-bold uppercase border border-gray-200 shadow-sm shrink-0 flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> Locked</span>}
                    <HearingStatusBadge status={hearing.status} />
                    {user?.role === ROLE.COURT_USER && (
                        <DeleteHearingButton onDelete={handleDeleteHearing} disabled={updating} />
                    )}
                </div>
            </div>

            {/* Party Info Row */}
            {hearing.caseId && (
                <div className="mb-4 flex flex-wrap gap-2 text-sm text-gray-600 bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                    <div className="w-full sm:w-auto flex-1">
                        <span className="font-semibold text-gray-400 text-[10px] uppercase block mb-0.5">Plaintiff</span>
                        <span className="font-bold text-gray-800">{hearing.caseId.plaintiff?.name || 'N/A'}</span>
                    </div>
                    <div className="w-px bg-gray-200 hidden sm:block"></div>
                    <div className="w-full sm:w-auto flex-1">
                        <span className="font-semibold text-gray-400 text-[10px] uppercase block mb-0.5">Defendant</span>
                        <span className="font-bold text-gray-800">{hearing.caseId.defendant?.name || 'N/A'}</span>
                    </div>
                    {hearing.courtHall && (
                        <>
                            <div className="w-px bg-gray-200 hidden sm:block"></div>
                            <div className="w-full sm:w-auto flex-1">
                                <span className="font-semibold text-gray-400 text-[10px] uppercase block mb-0.5">Court Hall</span>
                                <span className="font-bold text-gray-700">{hearing.courtHall}</span>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Expandable Details Section */}
            <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}>
                <div className="overflow-hidden space-y-4">

                    {/* Hearing Details Section */}
                    <div className="space-y-3 pt-2">
                        {hearing.caseId?.description && (
                            <div className="text-sm text-gray-600 border-l-4 border-gray-200 pl-3">
                                <p className="line-clamp-2 italic">"{hearing.caseId.description}"</p>
                            </div>
                        )}

                        {hearing.description && (
                            <div className="text-sm text-gray-700 bg-indigo-50/50 p-4 rounded-lg border border-indigo-100/50 shadow-inner">
                                <p className="font-semibold text-indigo-400 text-xs uppercase mb-1.5 flex items-center gap-1.5">
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Hearing Agenda
                                </p>
                                <p className="whitespace-pre-wrap">{hearing.description}</p>
                            </div>
                        )}

                        {(hearing.outcome || hearing.logs || user?.role === ROLE.COURT_USER) && (
                            <div className="grid grid-cols-1 gap-3 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-100 items-start">
                                {hearing.outcome && (
                                    <div>
                                        <p className="font-bold text-gray-600 text-xs uppercase mb-1 border-b border-gray-200 pb-1">Outcome</p>
                                        <p className="whitespace-pre-wrap text-gray-800">{hearing.outcome}</p>
                                    </div>
                                )}
                                {(hearing.logs || user?.role === ROLE.COURT_USER) && (
                                    <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-3">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-gray-600 text-xs uppercase">Logs</p>
                                            {hearing.logs && <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>}
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setIsLogsModalOpen(true); }}
                                            className={`text-xs font-semibold px-4 py-1.5 bg-white border rounded-md transition shadow-sm flex items-center gap-1.5 ${!hearing.logs && canManageHearings
                                                ? 'text-green-600 border-green-200 hover:bg-green-50'
                                                : 'text-indigo-600 border-indigo-200 hover:bg-indigo-50'
                                                }`}
                                        >
                                            {(!hearing.logs && canManageHearings) ? (
                                                <>
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                    </svg>
                                                    Add Log
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                    View Logs
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Evidence Section */}
                    <EvidenceList
                        caseId={hearing.caseId?._id || hearing.caseId}
                        hearing={hearing}
                        user={user}
                    />

                    {/* Action Section */}
                    {user?.role === ROLE.COURT_USER && !hearing.isLocked && (
                        <div className="pt-4 pb-2 border-t border-gray-100 flex justify-end" onClick={(e) => e.stopPropagation()}>
                            <LockHearingButton onLock={handleLockHearing} disabled={updating} />
                        </div>
                    )}

                    {canManageHearings && !hearing.isLocked && (
                        <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                            {!isCompleted && (
                                <>
                                    <button
                                        onClick={(e) => handleStatusUpdate(e, 'COMPLETED')}
                                        disabled={updating}
                                        className="text-xs font-semibold px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition shadow-sm border border-green-200 disabled:opacity-50"
                                    >
                                        Mark Completed
                                    </button>
                                    <button
                                        onClick={(e) => handleStatusUpdate(e, 'ADJOURNED')}
                                        disabled={updating}
                                        className="text-xs font-semibold px-4 py-2 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 rounded-lg transition shadow-sm border border-yellow-200 disabled:opacity-50"
                                    >
                                        Adjourn
                                    </button>
                                    <button
                                        onClick={(e) => handleStatusUpdate(e, 'CANCELLED')}
                                        disabled={updating}
                                        className="text-xs font-semibold px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg transition shadow-sm border border-red-200 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                </>
                            )}
                            <button
                                onClick={(e) => { e.stopPropagation(); toast('Reschedule coming soon!', { icon: <Construction className="w-4 h-4 text-orange-500" /> }) }}
                                className="text-xs font-semibold px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg transition shadow-sm border border-indigo-200"
                            >
                                Reschedule
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Expand/Collapse Trigger (always visible at bottom) */}
            <div className="pt-3 mt-2 flex justify-center border-t border-gray-50/50">
                <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 group-hover:text-indigo-500 transition-colors flex items-center gap-1">
                    {isExpanded ? 'Collapse Details' : 'Expand Details'}
                    <svg className={`w-3.5 h-3.5 transform transition-transform duration-300 ${isExpanded ? 'rotate-180 text-indigo-500' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </span>
            </div>
        </div>
    );
};

export default HearingTimelineItem;
