import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import ChatWidget from '../modules/chat/components/ChatWidget';
import AIChatWidget from '../modules/chat/components/AIChatWidget';

const ROLE_LABELS = {
    CLIENT: 'Client Portal',
    LAWYER: 'Lawyer Portal',
    COURT_USER: 'Court Portal',
    FINANCIAL_ADMIN: 'Finance Portal',
    ADMIN: 'Admin Portal',
    POLICE_STATION: 'Police Portal',
};

const MainLayout = () => {
    const { user } = useAuth();

    const pageTitle = user?.role ? ROLE_LABELS[user.role] : 'Dashboard';

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-64 overflow-hidden">
                <Header title={pageTitle} />
                <main className="flex-1 overflow-y-auto px-6 py-6 scroll-smooth">
                    <Outlet />
                </main>
            </div>
            {/* Floating chat widget — fixed overlay, visible on all pages for CLIENT, LAWYER, and POLICE_STATION */}
            {(['CLIENT', 'LAWYER', 'POLICE_STATION'].includes(user?.role)) && <ChatWidget />}
            
            {/* Floating AI chatbot widget — visible for CLIENT and LAWYER */}
            {(['CLIENT', 'LAWYER'].includes(user?.role)) && <AIChatWidget />}
        </div>
    );
};

export default MainLayout;
