const StatCard = ({ title, value, icon, colorClass = 'bg-indigo-50 text-indigo-600' }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            {icon && (
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${colorClass}`}>
                    {icon}
                </div>
            )}
            <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-0.5">
                    {value === undefined || value === null ? '—' : value}
                </p>
            </div>
        </div>
    );
};

export default StatCard;
