const STATUS_COLORS = {
    SCHEDULED: 'bg-blue-100 text-blue-800 border-blue-200',
    COMPLETED: 'bg-green-100 text-green-800 border-green-200',
    ADJOURNED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    CANCELLED: 'bg-red-100 text-red-800 border-red-200',
};

const HearingStatusBadge = ({ status }) => {
    if (!status) return null;

    const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-700 border-gray-200';
    const label = status.replace(/_/g, ' ');

    return (
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border tracking-wide uppercase ${colorClass}`}>
            {label}
        </span>
    );
};

export default HearingStatusBadge;
