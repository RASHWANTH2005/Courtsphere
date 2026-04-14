import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import {
    FolderOpen, Scale, CheckCircle, Repeat, ReceiptText,
    Banknote, ClipboardList, Briefcase, Mailbox, Calendar,
    Search, Hourglass, Paperclip, CalendarDays
} from 'lucide-react';

// ── Role → API endpoint ──────────────────────────────────────────────────────
const ROLE_ENDPOINT = {
    CLIENT: '/dashboard/client',
    LAWYER: '/dashboard/lawyer',
    COURT_USER: '/dashboard/court',
    FINANCIAL_ADMIN: '/dashboard/finance',
    POLICE_STATION: '/dashboard/police',
};

// ── Role → stat card config ──────────────────────────────────────────────────
const buildCards = (role, data) => {
    if (!data) return [];
    switch (role) {
        case 'CLIENT':
            return [
                { title: 'Total Cases', value: data.totalCases, icon: <FolderOpen className="w-5 h-5" />, colorClass: 'bg-indigo-50 text-indigo-600' },
                { title: 'Active Cases', value: data.activeCases, icon: <Scale className="w-5 h-5" />, colorClass: 'bg-green-50 text-green-600' },
                { title: 'Closed Cases', value: data.closedCases, icon: <CheckCircle className="w-5 h-5" />, colorClass: 'bg-gray-50 text-gray-500' },
                { title: 'Appealed Cases', value: data.appealedCases, icon: <Repeat className="w-5 h-5" />, colorClass: 'bg-purple-50 text-purple-600' },
                { title: 'Pending Invoices', value: data.pendingInvoicesCount, icon: <ReceiptText className="w-5 h-5" />, colorClass: 'bg-orange-50 text-orange-500' },
                {
                    title: 'Total Due (₹)',
                    value: data.totalDueAmount ? `₹${data.totalDueAmount.toLocaleString()}` : '₹0',
                    icon: <Banknote className="w-5 h-5" />,
                    colorClass: 'bg-red-50 text-red-500',
                },
            ];
        case 'LAWYER':
            return [
                { title: 'Assigned Cases', value: data.totalAssignedCases, icon: <ClipboardList className="w-5 h-5" />, colorClass: 'bg-indigo-50 text-indigo-600' },
                { title: 'Active Cases', value: data.activeCases, icon: <Scale className="w-5 h-5" />, colorClass: 'bg-green-50 text-green-600' },
                { title: 'Pending Invoices', value: data.pendingInvoicesGenerated, icon: <ReceiptText className="w-5 h-5" />, colorClass: 'bg-orange-50 text-orange-500' },
                {
                    title: 'Revenue Generated (₹)',
                    value: data.totalRevenueGenerated ? `₹${data.totalRevenueGenerated.toLocaleString()}` : '₹0',
                    icon: <Briefcase className="w-5 h-5" />,
                    colorClass: 'bg-emerald-50 text-emerald-600',
                },
            ];
        case 'COURT_USER':
            return [
                { title: 'Active Cases', value: data.totalActiveCases, icon: <Scale className="w-5 h-5" />, colorClass: 'bg-indigo-50 text-indigo-600' },
                { title: 'Pending Acknowledgment', value: data.pendingAcknowledgmentCases, icon: <Mailbox className="w-5 h-5" />, colorClass: 'bg-yellow-50 text-yellow-600' },
                { title: 'Hearings Today', value: data.hearingsToday, icon: <Calendar className="w-5 h-5" />, colorClass: 'bg-blue-50 text-blue-600' },
                { title: 'Pending Approvals', value: data.pendingInvoiceApprovals, icon: <Search className="w-5 h-5" />, colorClass: 'bg-orange-50 text-orange-500' },
                { title: 'Appeals Filed', value: data.totalAppealsFiled, icon: <Repeat className="w-5 h-5" />, colorClass: 'bg-purple-50 text-purple-600' },
            ];
        case 'FINANCIAL_ADMIN':
            return [
                {
                    title: 'Revenue Collected (₹)',
                    value: data.totalRevenueCollected ? `₹${data.totalRevenueCollected.toLocaleString()}` : '₹0',
                    icon: <Banknote className="w-5 h-5" />,
                    colorClass: 'bg-emerald-50 text-emerald-600',
                },
                { title: 'Pending Approvals', value: data.pendingInvoiceApprovals, icon: <Search className="w-5 h-5" />, colorClass: 'bg-orange-50 text-orange-500' },
                { title: 'Approved Invoices', value: data.approvedInvoices, icon: <CheckCircle className="w-5 h-5" />, colorClass: 'bg-green-50 text-green-600' },
                { title: 'Unpaid Invoices', value: data.unpaidInvoices, icon: <Hourglass className="w-5 h-5" />, colorClass: 'bg-red-50 text-red-500' },
                { title: "Today's Payments", value: data.todayPayments, icon: <CalendarDays className="w-5 h-5" />, colorClass: 'bg-blue-50 text-blue-600' },
            ];
        case 'POLICE_STATION':
            return [
                { title: 'Pro Bono Cases Registered', value: data.totalProBonoCasesRegistered, icon: <ClipboardList className="w-5 h-5" />, colorClass: 'bg-indigo-50 text-indigo-600' },
                { title: 'Active Cases', value: data.activeProBonoCases, icon: <Scale className="w-5 h-5" />, colorClass: 'bg-green-50 text-green-600' },
                { title: 'Closed Cases', value: data.closedProBonoCases, icon: <CheckCircle className="w-5 h-5" />, colorClass: 'bg-gray-50 text-gray-500' },
                { title: 'Appealed Cases', value: data.appealedProBonoCases, icon: <Repeat className="w-5 h-5" />, colorClass: 'bg-purple-50 text-purple-600' },
                { title: 'Evidence Submitted', value: data.evidenceSubmittedCount, icon: <Paperclip className="w-5 h-5" />, colorClass: 'bg-blue-50 text-blue-600' },
            ];
        default:
            return [];
    }
};

// ── Upcoming hearings list ────────────────────────────────────────────────────
const UpcomingHearings = ({ hearings }) => {
    if (!hearings || hearings.length === 0) return null;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6">
            <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Upcoming Hearings
            </h3>
            <div className="space-y-3">
                {hearings.slice(0, 5).map((h, i) => (
                    <div key={h._id || i} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                        <span className="text-sm text-gray-700 font-medium">
                            {h.caseId?.title || 'Case'}
                        </span>
                        <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium">
                            {new Date(h.hearingDate).toLocaleDateString('en-IN', {
                                day: '2-digit', month: 'short', year: 'numeric',
                            })}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user?.role) return;
        const endpoint = ROLE_ENDPOINT[user.role];
        if (!endpoint) {
            setLoading(false);
            return;
        }

        const fetchDashboard = async () => {
            try {
                setLoading(true);
                const { data: resData } = await api.get(endpoint);
                setData(resData);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load dashboard data.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [user?.role]);

    const cards = buildCards(user?.role, data);
    const upcomingHearings = data?.upcomingHearings || [];

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            <main className="flex-1 overflow-y-auto">
                {/* Welcome banner */}
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-800">
                        Welcome back, <span className="text-indigo-600">{user?.name || 'User'}</span>
                    </h2>
                    <p className="text-gray-400 text-sm mt-0.5">Here is your overview for today.</p>
                </div>

                {/* Loading state */}
                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <div className="flex flex-col items-center gap-3 text-gray-400">
                            <svg className="animate-spin h-8 w-8 text-indigo-500" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                            <span className="text-sm">Loading dashboard...</span>
                        </div>
                    </div>
                )}

                {/* Error state */}
                {!loading && error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-5 py-4 text-sm">
                        {error}
                    </div>
                )}

                {/* Stat cards grid */}
                {!loading && !error && (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {cards.map((card, i) => (
                                <StatCard
                                    key={i}
                                    title={card.title}
                                    value={card.value}
                                    icon={card.icon}
                                    colorClass={card.colorClass}
                                />
                            ))}
                        </div>

                        {/* Upcoming hearings */}
                        <UpcomingHearings hearings={upcomingHearings} />
                    </>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
