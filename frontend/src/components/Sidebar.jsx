import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Home, FolderOpen, Scale, ReceiptText, CreditCard,
    Users, Inbox, Handshake, ClipboardList,
    Landmark, FileSignature, Banknote, LogOut
} from 'lucide-react';

const navItems = {
    CLIENT: [
        { label: 'Dashboard', path: '/dashboard/client', icon: <Home className="w-5 h-5" /> },
        { label: 'My Cases', path: '/cases', icon: <FolderOpen className="w-5 h-5" /> },
        { label: 'My Lawyer', path: '/client/lawyer', icon: <Scale className="w-5 h-5" /> },
        { label: 'My Invoices', path: '/client/invoices', icon: <ReceiptText className="w-5 h-5" /> },
        { label: 'Transactions', path: '/client/transactions', icon: <CreditCard className="w-5 h-5" /> }
    ],
    LAWYER: [
        { label: 'Dashboard', path: '/dashboard/lawyer', icon: <Home className="w-5 h-5" /> },
        { label: 'Assigned Cases', path: '/cases', icon: <Scale className="w-5 h-5" /> },
        { label: 'My Clients', path: '/lawyer/clients', icon: <Users className="w-5 h-5" /> },
        { label: 'Requests', path: '/lawyer/requests', icon: <Inbox className="w-5 h-5" /> },
        { label: 'Available Pro Bono', path: '/lawyer/probono/available', icon: <Handshake className="w-5 h-5" /> },
        { label: 'My Pro Bono Cases', path: '/lawyer/probono/mine', icon: <ClipboardList className="w-5 h-5" /> },
        { label: 'My Invoices', path: '/lawyer/invoices', icon: <ReceiptText className="w-5 h-5" /> },
        { label: 'Transactions', path: '/lawyer/transactions', icon: <CreditCard className="w-5 h-5" /> }
    ],
    COURT_USER: [
        { label: 'Dashboard', path: '/dashboard/court', icon: <Home className="w-5 h-5" /> },
        { label: 'All Cases', path: '/cases', icon: <Landmark className="w-5 h-5" /> }
    ],
    FINANCIAL_ADMIN: [
        { label: 'Dashboard', path: '/dashboard/finance', icon: <Home className="w-5 h-5" /> },
        { label: 'Verify Invoices', path: '/finance/invoices', icon: <FileSignature className="w-5 h-5" /> },
        { label: 'Transaction Logs', path: '/finance/transactions', icon: <Banknote className="w-5 h-5" /> },
        { label: 'Cases (Read-Only)', path: '/cases', icon: <FolderOpen className="w-5 h-5" /> }
    ],
    ADMIN: [{ label: 'Dashboard', path: '/dashboard/admin', icon: <Home className="w-5 h-5" /> }],
    POLICE_STATION: [
        { label: 'Dashboard', path: '/dashboard/police', icon: <Home className="w-5 h-5" /> },
        { label: 'My Pro Bono Cases', path: '/cases', icon: <ClipboardList className="w-5 h-5" /> }
    ],
};

const ROLE_LABELS = {
    CLIENT: 'Client Portal',
    LAWYER: 'Lawyer Portal',
    COURT_USER: 'Court Portal',
    FINANCIAL_ADMIN: 'Finance Portal',
    ADMIN: 'Admin Portal',
    POLICE_STATION: 'Police Portal',
};

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const items = navItems[user?.role] || [];

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    return (
        <aside className="h-screen w-64 bg-white shadow-md flex flex-col fixed left-0 top-0 z-10">
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
                <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                    </svg>
                </div>
                <div>
                    <p className="font-bold text-gray-800 text-sm">CourtSphere</p>
                    <p className="text-xs text-indigo-500 font-medium">{ROLE_LABELS[user?.role] || 'Portal'}</p>
                </div>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 px-4 py-4 space-y-1">
                {items.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${isActive
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                            }`
                        }
                    >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* User + Logout */}
            <div className="px-4 py-4 border-t border-gray-100">
                <div className="px-3 py-2 mb-2">
                    <p className="text-xs font-semibold text-gray-700 truncate">{user?.name || 'User'}</p>
                    <p className="text-xs text-gray-400 font-mono">****{user?.aadhaarNumber?.slice(-4)}</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
