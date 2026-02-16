import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';
import { Login } from './Login';
import { Dashboard } from './Dashboard';
import { POS } from './POS';
import { Marketing } from './Marketing';
import { StoreFront } from './StoreFront';
import { Inventory } from './Inventory';
import { CRM } from './CRM';
import { Finance } from './Finance';
import { HR } from './HR';
import { Settings } from './Settings';
import { Reports } from './Reports';
import { SalesHistory } from './SalesHistory';
import { EStoreSettings } from './EStoreSettings';
import { EOrders } from './EOrders';
import { Purchases } from './Purchases';
import { FinanceTaxes } from './FinanceTaxes';
import { Payroll } from './Payroll';
import { Governance } from './Governance';
import { Support } from './Support';
import { Subscription } from './Subscription';
import { Tasks } from './Tasks';
import { Warehouses } from './Warehouses';
import { Quotes } from './Quotes';
import { Returns } from './Returns';
import { Loyalty } from './Loyalty';
import { Stocktake } from './Stocktake';
import { Coupons } from './Coupons';
import { MarketingAnalytics } from './MarketingAnalytics';
import { UnifiedInbox } from './UnifiedInbox';
import { Treasury } from './Treasury';
import { CustomerNotes } from './CustomerNotes';
import { Chatbot } from './Chatbot';
import { Reviews } from './Reviews';
import { ChartOfAccounts } from './ChartOfAccounts';
import { Backup } from './Backup';
import { Users } from './Users';
import { Notifications } from './Notifications';
import { Construction } from 'lucide-react';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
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