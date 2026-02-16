import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Marketing } from './pages/Marketing';
import { StoreFront } from './pages/StoreFront';
import { Inventory } from './pages/Inventory';
import { CRM } from './pages/CRM';
import { Finance } from './pages/Finance';
import { HR } from './pages/HR';
import { Settings } from './pages/Settings';
import { Reports } from './pages/Reports';
import { SalesHistory } from './pages/SalesHistory';
import { EStoreSettings } from './pages/EStoreSettings';
import { EOrders } from './pages/EOrders';
import { Purchases } from './pages/Purchases';
import { FinanceTaxes } from './pages/FinanceTaxes';
import { Payroll } from './pages/Payroll';
import { Governance } from './pages/Governance';
import { Support } from './pages/Support';
import { Subscription } from './pages/Subscription';
import { Tasks } from './pages/Tasks';
import { Warehouses } from './pages/Warehouses';
import { Quotes } from './pages/Quotes';
import { Returns } from './pages/Returns';
import { Loyalty } from './pages/Loyalty';
import { Stocktake } from './pages/Stocktake';
import { Coupons } from './pages/Coupons';
import { MarketingAnalytics } from './pages/MarketingAnalytics';
import { UnifiedInbox } from './pages/UnifiedInbox';
import { Treasury } from './pages/Treasury';
import { CustomerNotes } from './pages/CustomerNotes';
import { Chatbot } from './pages/Chatbot';
import { Reviews } from './pages/Reviews';
import { ChartOfAccounts } from './pages/ChartOfAccounts';
import { Backup } from './pages/Backup';
import { Users } from './pages/Users';
import { Notifications } from './pages/Notifications';
import { Construction } from 'lucide-react';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, daysLeftInTrial } = useAuth();
  const location = useLocation();
  
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  // Trial Expiry Check
  // Allow access to /subscription even if expired
  if (daysLeftInTrial <= 0 && location.pathname !== '/subscription') {
     return <Navigate to="/subscription?expired=true" />;
  }
  
  return <Layout children={children} />;
};

const RoleRoute: React.FC<{ children: React.ReactNode, permission: string }> = ({ children, permission }) => {
  const { hasPermission, isLoading } = useAuth();
  
  if (isLoading) return <div>Checking permissions...</div>;
  if (!hasPermission(permission)) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <h2 className="text-2xl font-bold text-red-500 mb-2">غير مصرح لك بالدخول</h2>
        <p className="text-slate-500">ليس لديك الصلاحيات الكافية للوصول إلى هذه الصفحة.</p>
      </div>
    );
  }
  
  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Store Route */}
      <Route path="/Titan/:storeId" element={<StoreFront />} />
      
      {/* Auth Route */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* --- DASHBOARD --- */}
      <Route path="/" element={<ProtectedRoute children={<Dashboard />} />} />
      <Route path="/tasks" element={<ProtectedRoute children={<Tasks />} />} />
      <Route path="/notifications" element={<ProtectedRoute children={<Notifications />} />} />
      
      {/* --- SALES & CRM --- */}
      <Route path="/pos" element={<ProtectedRoute children={<RoleRoute permission="POS" children={<POS />} />} />} />
      <Route path="/sales" element={<Navigate to="/pos" />} />
      <Route path="/sales-history" element={<ProtectedRoute children={<SalesHistory />} />} />
      <Route path="/quotes" element={<ProtectedRoute children={<Quotes />} />} />
      <Route path="/returns" element={<ProtectedRoute children={<Returns />} />} />
      
      <Route path="/crm" element={<ProtectedRoute children={<CRM />} />} />
      <Route path="/crm/loyalty" element={<ProtectedRoute children={<Loyalty />} />} />
      <Route path="/crm/notes" element={<ProtectedRoute children={<CustomerNotes />} />} />
      
      {/* --- MARKETING --- */}
      <Route path="/marketing" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Marketing />} />} />} />
      <Route path="/marketing/analytics" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<MarketingAnalytics />} />} />} />
      <Route path="/marketing/social" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Marketing />} />} />} />
      <Route path="/social" element={<Navigate to="/marketing/social" />} />
      <Route path="/inbox" element={<ProtectedRoute children={<UnifiedInbox />} />} />
      <Route path="/chatbot" element={<ProtectedRoute children={<Chatbot />} />} />
      
      {/* --- E-STORE --- */}
      <Route path="/e-store" element={<Navigate to="/e-store-settings" />} />
      <Route path="/e-store-settings" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<EStoreSettings />} />} />} />
      <Route path="/e-orders" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<EOrders />} />} />} />
      <Route path="/coupons" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Coupons />} />} />} />
      <Route path="/reviews" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Reviews />} />} />} />
      
      {/* --- INVENTORY & SUPPLY CHAIN --- */}
      <Route path="/inventory" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Inventory />} />} />} />
      <Route path="/inventory/stocktake" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Stocktake />} />} />} />
      <Route path="/inventory/alerts" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Inventory />} />} />} />
      
      <Route path="/purchases" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Purchases />} />} />} />
      <Route path="/bills" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Purchases />} />} />} />
      
      <Route path="/branches" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Warehouses />} />} />} />
      <Route path="/warehouses" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_INVENTORY" children={<Warehouses />} />} />} />
      
      {/* --- FINANCE --- */}
      <Route path="/finance" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_FINANCE" children={<Finance />} />} />} />
      <Route path="/finance/chart" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_FINANCE" children={<ChartOfAccounts />} />} />} />
      <Route path="/finance/treasury" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_FINANCE" children={<Treasury />} />} />} />
      <Route path="/finance/taxes" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_FINANCE" children={<FinanceTaxes />} />} />} />
      <Route path="/finance/pnl" element={<ProtectedRoute children={<RoleRoute permission="VIEW_REPORTS" children={<Reports />} />} />} />
      <Route path="/finance/balance-sheet" element={<ProtectedRoute children={<RoleRoute permission="VIEW_REPORTS" children={<Reports />} />} />} />
      
      {/* --- HR --- */}
      <Route path="/hr" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_EMPLOYEES" children={<HR />} />} />} />
      <Route path="/hr/payroll" element={<ProtectedRoute children={<RoleRoute permission="MANAGE_EMPLOYEES" children={<Payroll />} />} />} />
      
      {/* --- SYSTEM & REPORTS --- */}
      <Route path="/reports" element={<ProtectedRoute children={<RoleRoute permission="VIEW_REPORTS" children={<Reports />} />} />} />
      
      <Route path="/settings" element={<ProtectedRoute children={<Settings />} />} />
      <Route path="/settings/users" element={<ProtectedRoute children={<RoleRoute permission="*" children={<Users />} />} />} />
      <Route path="/settings/backup" element={<ProtectedRoute children={<Backup />} />} />
      
      <Route path="/governance" element={<ProtectedRoute children={<Governance />} />} />
      <Route path="/governance/permissions" element={<ProtectedRoute children={<Governance />} />} />
      
      <Route path="/support" element={<ProtectedRoute children={<Support />} />} />
      <Route path="/subscription" element={<ProtectedRoute children={<Subscription />} />} />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <HashRouter>
      <AuthProvider children={<AppRoutes />} />
    </HashRouter>
  );
}