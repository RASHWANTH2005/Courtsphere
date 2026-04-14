import toast from 'react-hot-toast';

const LockHearingButton = ({ onLock, disabled }) => {

    const handleClick = (e) => {
        e.stopPropagation(); // prevent accordion
        if (window.confirm('This will prevent further modification and evidence uploads. Are you sure you want to lock this hearing?')) {
            onLock();
        }
    };

    return (
        <button
            onClick={handleClick}
            disabled={disabled}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 bg-gray-800 text-white hover:bg-gray-700 rounded-lg transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Lock Hearing
        </button>
    );
};

export default LockHearingButton;
