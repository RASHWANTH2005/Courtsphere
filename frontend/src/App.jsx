import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';
import { Toaster } from 'react-hot-toast';

// Layouts
import MainLayout from './layouts/MainLayout';

// Auth Pages
import Login from './pages/Login';
import VerifyOtp from './pages/VerifyOtp';

// Dashboard
import Dashboard from './pages/Dashboard';

import CaseList from './modules/cases/CaseList';
import CaseDetails from './modules/cases/CaseDetails';
import CreateCase from './modules/cases/CreateCase';

// Lawyer Modules
import LawyerRequests from './modules/lawyer/pages/LawyerRequests';
import MyClients from './modules/lawyer/pages/MyClients';

// Client Modules
import MyLawyer from './modules/client/pages/MyLawyer';

// Lawyer Pro Bono
import AvailableProBonoCases from './modules/lawyer/pages/AvailableProBonoCases';
import MyProBonoCases from './modules/lawyer/pages/MyProBonoCases';

// Finance & Client Billing
import VerifyInvoices from './modules/finance/pages/VerifyInvoices';
import TransactionLogs from './modules/finance/pages/TransactionLogs';
import MyInvoices from './modules/finance/pages/MyInvoices';


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/verify" element={<VerifyOtp />} />

          {/* Protected Area (Requires Auth) */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>

            {/* Dashboard Routes based on role */}
            <Route path="dashboard/:role" element={<Dashboard />} />

            {/* Cases Module */}
            <Route path="cases" element={<CaseList />} />
            <Route path="cases/:id" element={<CaseDetails />} />

            {/* Role-Specific Examples */}
            {/* CLIENT and POLICE can file cases */}
            <Route element={<RoleRoute allowedRoles={['CLIENT', 'POLICE_STATION']} />}>
              <Route path="cases/new" element={<CreateCase />} />
            </Route>

            {/* COURT_USER hearing schedule */}
            <Route element={<RoleRoute allowedRoles={['COURT_USER']} />}>
              <Route path="hearings/schedule" element={<div>Schedule Hearing</div>} />
            </Route>

            {/* LAWYER Specific Routes */}
            <Route element={<RoleRoute allowedRoles={['LAWYER']} />}>
              <Route path="lawyer/requests" element={<LawyerRequests />} />
              <Route path="lawyer/clients" element={<MyClients />} />
              <Route path="lawyer/probono/available" element={<AvailableProBonoCases />} />
              <Route path="lawyer/probono/mine" element={<MyProBonoCases />} />
              <Route path="lawyer/invoices" element={<MyInvoices />} />
              <Route path="lawyer/transactions" element={<TransactionLogs />} />
            </Route>

            {/* FINANCIAL_ADMIN Specific Routes */}
            <Route element={<RoleRoute allowedRoles={['FINANCIAL_ADMIN']} />}>
              <Route path="finance/invoices" element={<VerifyInvoices />} />
              <Route path="finance/transactions" element={<TransactionLogs />} />
            </Route>

            {/* CLIENT Specific Routes */}
            <Route element={<RoleRoute allowedRoles={['CLIENT']} />}>
              <Route path="client/lawyer" element={<MyLawyer />} />
              <Route path="client/invoices" element={<MyInvoices />} />
              <Route path="client/transactions" element={<TransactionLogs />} />
            </Route>

            {/* Other routes (Placeholders) */}
            <Route path="hearings" element={<div>Hearing List</div>} />
            <Route path="evidence" element={<div>Evidence List</div>} />
            <Route path="invoices" element={<div>Invoice List</div>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
