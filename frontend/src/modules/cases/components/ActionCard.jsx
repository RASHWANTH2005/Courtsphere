const COLOR_VARIANTS = {
    indigo: 'border-l-indigo-500 hover:bg-indigo-50 text-indigo-700 focus:ring-indigo-500 border-indigo-100',
    blue: 'border-l-blue-500 hover:bg-blue-50 text-blue-700 focus:ring-blue-500 border-blue-100',
    red: 'border-l-red-500 hover:bg-red-50 text-red-700 focus:ring-red-500 border-red-100',
    green: 'border-l-green-500 hover:bg-green-50 text-green-700 focus:ring-green-500 border-green-100',
    gray: 'border-l-gray-500 hover:bg-gray-100 text-gray-700 focus:ring-gray-500 border-gray-200',
};

const ActionCard = ({ icon, title, color = 'indigo', onClick, disabled = false }) => {
    const variantClasses = disabled
        ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed border-l-gray-300'
        : COLOR_VARIANTS[color] || COLOR_VARIANTS.indigo;

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`bg-white rounded-xl shadow-sm border p-4 text-center transition border-l-4 focus:outline-none focus:ring-2 focus:ring-offset-2 flex flex-col items-center justify-center min-h-[100px] w-full ${variantClasses}`}
        >
            <span className={`block text-2xl mb-2 ${disabled ? 'opacity-50' : ''}`}>{icon}</span>
            <span className="font-semibold text-sm">{title}</span>
        </button>
    );
};

export default ActionCard;
