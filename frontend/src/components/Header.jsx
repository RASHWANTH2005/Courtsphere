import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
    CLIENT: 'Client',
    LAWYER: 'Lawyer',
    COURT_USER: 'Court User',
    FINANCIAL_ADMIN: 'Financial Admin',
    ADMIN: 'Administrator',
    POLICE_STATION: 'Police Station',
};

const ROLE_COLORS = {
    CLIENT: 'bg-blue-100 text-blue-700',
    LAWYER: 'bg-purple-100 text-purple-700',
    COURT_USER: 'bg-green-100 text-green-700',
    FINANCIAL_ADMIN: 'bg-amber-100 text-amber-700',
    ADMIN: 'bg-red-100 text-red-700',
    POLICE_STATION: 'bg-gray-100 text-gray-700',
};

const Header = ({ title = 'Dashboard' }) => {
    const { user } = useAuth();

    return (
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
            <h1 className="text-lg font-bold text-gray-800">{title}</h1>
            <div className="flex items-center gap-3">
                <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${ROLE_COLORS[user?.role] || 'bg-gray-100 text-gray-600'}`}
                >
                    {ROLE_LABELS[user?.role] || user?.role}
                </span>
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
            </div>
        </header>
    );
};

export default Header;
