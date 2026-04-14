const STATUS_COLORS = {
    PENDING_ACK: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    ACTIVE: 'bg-green-100 text-green-800 border-green-200',
    CLOSED: 'bg-gray-100 text-gray-800 border-gray-200',
    APPEALED: 'bg-purple-100 text-purple-800 border-purple-200',
};

const StatusBadge = ({ status }) => {
    if (!status) return null;

    const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-700 border-gray-200';
    const label = status.replace(/_/g, ' ');

    return (
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border tracking-wide uppercase ${colorClass}`}>
            {label}
        </span>
    );
};

export default StatusBadge;
