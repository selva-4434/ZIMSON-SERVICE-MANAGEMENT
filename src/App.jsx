import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './hooks/useAuth';
import AppLayout from './components/layout/AppLayout';

// Auth
import Login from './pages/Login';

// Core
import Dashboard from './pages/Dashboard';
import SRList from './pages/SRList';
import SRFForm from './pages/SRFForm';
import EstimateApproval from './pages/EstimateApproval';
import TechnicianPanel from './pages/TechnicianPanel';
import HOProcessing from './pages/HOProcessing';
import HOUserPanel from './pages/HOUserPanel';
import Invoice from './pages/Invoice';

// Customer
import CustomerManagement from './pages/CustomerManagement';

// Service
import QuickBill from './pages/QuickBill';

// Inventory
import Spares from './pages/inventory/Spares';
import SpareInward from './pages/inventory/SpareInward';
import SpareTransfer from './pages/inventory/SpareTransfer';

// SR Workflow
import SRTransfer from './pages/SRTransfer';
import SRReceived from './pages/SRReceived';
import TechnicianTrack from './pages/TechnicianTrack';

// Accounts
import Accounts from './pages/accounts/Accounts';

// Reports
import Reports from './pages/Reports';

// Master
import Master from './pages/Master';

// Purchase
import Purchase from './pages/purchase/Purchase';

// Warranty
import Warranty from './pages/Warranty';

// Sale
import { SaleSpareInward, SaleSpareTransfer } from './pages/SaleModule';

// 404
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'Inter, sans-serif', fontSize: '0.85rem' },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<AppLayout />}>
            {/* Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Service Management */}
            <Route path="/quick-bill" element={<QuickBill />} />
            <Route path="/srf" element={<SRList />} />
            <Route path="/srf/new" element={<SRFForm />} />
            <Route path="/srf/:id" element={<SRFForm />} />
            <Route path="/estimate" element={<EstimateApproval />} />
            <Route path="/estimate/:id" element={<EstimateApproval />} />
            <Route path="/technician" element={<TechnicianPanel />} />
            <Route path="/ho-processing" element={<HOProcessing />} />
            <Route path="/ho-user-panel" element={<HOUserPanel />} />
            <Route path="/invoice" element={<Invoice />} />
            <Route path="/invoice/:id" element={<Invoice />} />

            {/* Customer */}
            <Route path="/customers" element={<CustomerManagement />} />
            <Route path="/customers/new" element={<CustomerManagement />} />
            <Route path="/customers/:id" element={<CustomerManagement />} />

            {/* Inventory */}
            <Route path="/inventory/spares" element={<Spares />} />
            <Route path="/inventory/inward" element={<SpareInward />} />
            <Route path="/inventory/transfer" element={<SpareTransfer />} />

            {/* SR Workflow */}
            <Route path="/sr-transfer" element={<SRTransfer />} />
            <Route path="/sr-received" element={<SRReceived />} />
            <Route path="/technician-track" element={<TechnicianTrack />} />

            {/* Accounts */}
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/accounts/:tab" element={<Accounts />} />

            {/* Reports */}
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:type" element={<Reports />} />

            {/* Master */}
            <Route path="/master" element={<Master />} />
            <Route path="/master/:tab" element={<Master />} />

            {/* Purchase */}
            <Route path="/purchase" element={<Purchase />} />
            <Route path="/purchase/:tab" element={<Purchase />} />

            {/* Warranty */}
            <Route path="/warranty" element={<Warranty />} />

            {/* Sale */}
            <Route path="/sale/spare-inward" element={<SaleSpareInward />} />
            <Route path="/sale/spare-transfer" element={<SaleSpareTransfer />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
