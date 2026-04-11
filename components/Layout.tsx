
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, ShoppingCart, Package, Users, Settings, 
  LogOut, Menu, X, BarChart, Store,
  Megaphone, ChevronLeft, Briefcase, ShieldCheck, HelpCircle,
  Wifi, WifiOff, Bell, Search, Globe, RefreshCw, Smartphone,
  FileText, TrendingUp, CreditCard, Truck, Boxes, UserPlus,
  MessageSquare, Share2, Layers, ClipboardList, Wallet, PieChart,
  Eye, EyeOff, ArrowUp, ArrowDown, Plus, Trash2, Link as LinkIcon, Save, RotateCcw, Cloud, CloudOff,
  Activity, CheckSquare, Monitor, History, FilePlus, StickyNote, Image, MonitorPlay, PlusCircle, Inbox, Bot, Ticket, Star, ArrowRightLeft, AlertTriangle, Receipt, MapPin, Home, Book, DollarSign, List, Landmark, Percent, Scale, User, Banknote, Clock, Sliders, UserCog, Database, FileSearch, Lock, PanelLeftClose, PanelLeftOpen, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../services/mockDb';
import { Button, Input, Card } from './GlassUI';

// Icon Mapping
const ICON_MAP: any = {
  LayoutDashboard, ShoppingCart, Package, Users, Settings, LogOut, Menu, X, BarChart, Store,
  Megaphone, Briefcase, ShieldCheck, HelpCircle, Wifi, WifiOff, Bell, Search, Globe, RefreshCw, Smartphone,
  FileText, TrendingUp, CreditCard, Truck, Boxes, UserPlus, MessageSquare, Share2, Layers, ClipboardList, Wallet, PieChart,
  LinkIcon, Save, RotateCcw, Cloud, CloudOff,
  Activity, CheckSquare, Monitor, History, FilePlus, StickyNote, Image, MonitorPlay, PlusCircle, Inbox, Bot, Ticket, Star, ArrowRightLeft, AlertTriangle, Receipt, MapPin, Home, Book, DollarSign, List, Landmark, Percent, Scale, User, Banknote, Clock, Sliders, UserCog, Database, FileSearch, Lock, PanelLeftClose, PanelLeftOpen
};

// Refactored Menu Structure: Groups with SubItems
const DEFAULT_MENU_ITEMS = [
  {
    id: 'dashboard',
    type: 'group',
    iconName: 'LayoutDashboard',
    label: 'لوحة التحكم',
    path: '/',
    visible: true,
    permission: 'VIEW_DASHBOARD_BASIC',
    isOpen: true, // Default open
    subItems: [
      { label: 'نظرة عامة', path: '/', iconName: 'LayoutDashboard' },
      { label: 'مؤشرات الأداء', path: '/reports', iconName: 'Activity', permission: 'VIEW_REPORTS' },
      { label: 'المهام اليومية', path: '/tasks', iconName: 'CheckSquare' },
    ]
  },
  {
    id: 'sales_group',
    type: 'group',
    iconName: 'ShoppingCart',
    label: 'المبيعات والعملاء',
    path: '#',
    visible: true,
    permission: 'POS',
    subItems: [
      { label: 'نقطة البيع (POS)', path: '/pos', iconName: 'Monitor' },
      { label: 'سجل الفواتير', path: '/sales-history', iconName: 'History' },
      { label: 'العروض والأسعار', path: '/quotes', iconName: 'FilePlus' },
      { label: 'إدارة المرتجعات', path: '/returns', iconName: 'RotateCcw' },
      { label: 'قاعدة العملاء', path: '/crm', iconName: 'Users' },
      { label: 'برامج الولاء', path: '/crm/loyalty', iconName: 'Star' },
    ]
  },
  {
    id: 'inventory_group',
    type: 'group',
    iconName: 'Package',
    label: 'المخزون والمشتريات',
    path: '#',
    visible: true,
    permission: 'MANAGE_INVENTORY',
    subItems: [
      { label: 'المنتجات', path: '/inventory', iconName: 'Package' },
      { label: 'الجرد والتسويات', path: '/inventory/stocktake', iconName: 'ClipboardList' },
      { label: 'المشتريات', path: '/purchases', iconName: 'Truck' },
      { label: 'الفروع والمستودعات', path: '/warehouses', iconName: 'Boxes' },
      { label: 'تنبيهات النواقص', path: '/inventory/alerts', iconName: 'AlertTriangle' },
    ]
  },
  {
    id: 'marketing_group',
    type: 'group',
    iconName: 'Megaphone',
    label: 'التسويق والمراسة',
    path: '#',
    visible: true,
    permission: 'MANAGE_INVENTORY',
    subItems: [
      { label: 'الحملات الإعلانية', path: '/marketing', iconName: 'Image' },
      { label: 'تحليل الأداء', path: '/marketing/analytics', iconName: 'PieChart' },
      { label: 'الرسائل الموحدة', path: '/inbox', iconName: 'Inbox' },
      { label: 'الرد الآلي (Bot)', path: '/chatbot', iconName: 'Bot' },
    ]
  },
  {
    id: 'finance_group',
    type: 'group',
    iconName: 'Briefcase',
    label: 'المالية والمحاسبة',
    path: '#',
    visible: true,
    permission: 'MANAGE_FINANCE',
    subItems: [
      { label: 'القيود والعمليات', path: '/finance', iconName: 'Book' },
      { label: 'شجرة الحسابات', path: '/finance/chart', iconName: 'List' },
      { label: 'الخزينة والبنوك', path: '/finance/treasury', iconName: 'Landmark' },
      { label: 'الإقرارات الضريبية', path: '/finance/taxes', iconName: 'FileText' },
    ]
  },
  {
    id: 'hr_group',
    type: 'group',
    iconName: 'Users',
    label: 'الموارد البشرية',
    path: '#',
    visible: true,
    permission: 'MANAGE_EMPLOYEES',
    subItems: [
      { label: 'الموظفين', path: '/hr', iconName: 'User' },
      { label: 'مسير الرواتب', path: '/hr/payroll', iconName: 'Banknote' },
    ]
  },
  {
    id: 'ecommerce_group',
    type: 'group',
    iconName: 'Store',
    label: 'المتجر الإلكتروني',
    path: '#',
    visible: true,
    permission: 'MANAGE_INVENTORY',
    subItems: [
      { label: 'إعدادات المتجر', path: '/e-store-settings', iconName: 'Settings' },
      { label: 'الطلبات', path: '/e-orders', iconName: 'ShoppingCart' },
      { label: 'الكوبونات', path: '/coupons', iconName: 'Ticket' },
    ]
  },
  {
    id: 'settings_group',
    type: 'group',
    iconName: 'Settings',
    label: 'النظام والإعدادات',
    path: '#',
    visible: true,
    permission: '*',
    subItems: [
      { label: 'إعدادات عامة', path: '/settings', iconName: 'Sliders' },
      { label: 'المستخدمين', path: '/settings/users', iconName: 'UserCog' },
      { label: 'النسخ الاحتياطي', path: '/settings/backup', iconName: 'Database' },
      { label: 'سجل العمليات', path: '/governance', iconName: 'ShieldCheck' },
      { label: 'الدعم الفني', path: '/support', iconName: 'HelpCircle' },
    ]
  },
];

const SidebarGroup = ({ item, isCollapsed, isActive, onToggle }: any) => {
  const Icon = ICON_MAP[item.iconName] || HelpCircle;
  const [isOpen, setIsOpen] = useState(item.isOpen || false);
  const location = useLocation();
  
  // Use pathname for active state check in HashRouter
  const hasActiveChild = item.subItems?.some((sub: any) => sub.path === location.pathname); 

  return (
    <div className="mb-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 group ${
          hasActiveChild ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-white/60'
        }`}
        title={isCollapsed ? item.label : ''}
      >
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <Icon size={20} className={`${hasActiveChild ? 'text-blue-600' : 'text-slate-500'}`} />
          {!isCollapsed && <span className="font-bold text-sm">{item.label}</span>}
        </div>
        {!isCollapsed && (
          <ChevronDown size={16} className={`transition-transform duration-300 text-slate-400 ${isOpen ? 'rotate-180' : ''}`} />
        )}
      </button>

      {/* Sub Items */}
      <AnimatePresence>
        {isOpen && !isCollapsed && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mr-4 pl-2 border-r-2 border-slate-100 space-y-1 mt-1">
              {item.subItems.map((sub: any, idx: number) => {
                const SubIcon = sub.iconName ? ICON_MAP[sub.iconName] : null;
                const isSubActive = location.pathname === sub.path;
                return (
                  <Link 
                    key={idx}
                    to={sub.path}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-medium transition-colors ${
                      isSubActive ? 'text-blue-600 bg-blue-50 font-bold' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {SubIcon && <SubIcon size={14} className={isSubActive ? 'text-blue-600' : 'text-slate-400'} />}
                    {sub.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Tooltip-like Menu for Collapsed State */}
      {isCollapsed && (
         <div className="hidden group-hover:block absolute left-14 mt-[-40px] w-48 bg-white/90 backdrop-blur-md shadow-xl rounded-xl border border-white/50 p-2 z-50">
            <div className="font-bold text-xs text-slate-400 border-b pb-1 mb-1 px-2">{item.label}</div>
            {item.subItems.map((sub: any, idx: number) => (
               <Link key={idx} to={sub.path} className="block p-2 text-xs text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg">
                 {sub.label}
               </Link>
            ))}
         </div>
      )}
    </div>
  );
};

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout, daysLeftInTrial, hasPermission } = useAuth();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [menuSearch, setMenuSearch] = useState('');
  const [pendingSync, setPendingSync] = useState(db.getPendingSyncCount());
  const [isSyncing, setIsSyncing] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(db.getUnreadNotificationCount());
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const handleSync = async () => {
    if (!navigator.onLine) return;
    setIsSyncing(true);
    await db.syncWithServer();
    setPendingSync(0);
    setIsSyncing(false);
  };

  // Sync Logic
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (db.getPendingSyncCount() > 0) handleSync();
    };
    const handleOffline = () => setIsOnline(false);
    const handleDbChange = () => {
      setPendingSync(db.getPendingSyncCount());
      setUnreadNotifications(db.getUnreadNotificationCount());
    };
    
    window.addEventListener('db-change', handleDbChange);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('db-change', handleDbChange);
    };
  }, []);

  const filteredMenu = DEFAULT_MENU_ITEMS.filter((item: any) => {
    if (!item.visible) return false;
    if (item.permission && !hasPermission(item.permission)) return false;
    
    // Search Filter
    if (menuSearch) {
      const matchParent = item.label.toLowerCase().includes(menuSearch.toLowerCase());
      const matchChild = item.subItems?.some((s:any) => s.label.toLowerCase().includes(menuSearch.toLowerCase()));
      return matchParent || matchChild;
    }
    return true;
  });

  // Safe header title lookup
  const currentGroup = DEFAULT_MENU_ITEMS.find(g => g.subItems.some(s => location.pathname === s.path));
  const currentItem = currentGroup?.subItems.find(s => location.pathname === s.path);
  const pageTitle = currentItem?.label || 'لوحة التحكم';

  return (
    <div className="flex min-h-screen relative bg-[#eef2f6]">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed top-0 bottom-0 z-50 md:relative h-screen glass-panel border-l-0 border-r border-white/50 shadow-2xl transition-all duration-300 flex flex-col
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : 'translate-x-full md:translate-x-0'} 
          ${isSidebarCollapsed ? 'md:w-20' : 'md:w-72'}
        `}
      >
        <div className="p-4 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">T</div>
              {!isSidebarCollapsed && (
                <div>
                   <h1 className="font-black text-slate-800 text-lg leading-tight">TITAN</h1>
                   <span className="text-[10px] font-bold text-slate-400 tracking-wider">ERP SYSTEM</span>
                </div>
              )}
           </div>
           <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="hidden md:block text-slate-400 hover:text-blue-600">
              {isSidebarCollapsed ? <PanelLeftOpen size={20}/> : <PanelLeftClose size={20}/>}
           </button>
        </div>

        {/* Search */}
        {!isSidebarCollapsed && (
          <div className="px-4 mb-2">
            <div className="relative group">
               <input 
                 className="w-full bg-white/50 border border-slate-200 rounded-xl py-2.5 px-4 pl-10 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                 placeholder="بحث في القائمة..."
                 value={menuSearch}
                 onChange={e => setMenuSearch(e.target.value)}
               />
               <Search size={16} className="absolute left-3 top-3 text-slate-400 group-focus-within:text-blue-500" />
            </div>
          </div>
        )}

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-3 py-2 space-y-1">
           {filteredMenu.map((item) => (
             <SidebarGroup 
               key={item.id} 
               item={item} 
               isCollapsed={isSidebarCollapsed} 
             />
           ))}
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-200/50">
           <div className={`flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
              <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold border-2 border-white shadow-sm">
                 {user?.name.charAt(0)}
              </div>
              {!isSidebarCollapsed && (
                 <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{user?.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.role}</p>
                 </div>
              )}
              {!isSidebarCollapsed && (
                 <button onClick={logout} className="text-red-400 hover:text-red-600" title="تسجيل خروج">
                    <LogOut size={18} />
                 </button>
              )}
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-20 px-6 flex items-center justify-between bg-white/40 backdrop-blur-md border-b border-white/50 z-40 sticky top-0">
           <div className="flex items-center gap-4">
              <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 bg-white rounded-lg shadow-sm text-slate-600"><Menu size={20}/></button>
              <h2 className="text-xl font-bold text-slate-800 hidden sm:block">
                 {pageTitle}
              </h2>
           </div>

           <div className="flex items-center gap-3">
              {!isOnline && (
                 <div className="flex items-center gap-2 px-3 py-1.5 bg-red-100 text-red-600 rounded-lg text-xs font-bold animate-pulse">
                    <WifiOff size={14} /> غير متصل
                 </div>
              )}
              {pendingSync > 0 && isOnline && (
                 <button onClick={handleSync} className="flex items-center gap-2 px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold hover:bg-amber-200 transition-colors">
                    <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
                    مزامنة ({pendingSync})
                 </button>
              )}
              <div className="w-px h-6 bg-slate-300 mx-2"></div>
              <button className="p-2 hover:bg-white rounded-full text-slate-500 relative">
                 <Bell size={20} />
                 {unreadNotifications > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white"></span>}
              </button>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
           <motion.div initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} className="max-w-7xl mx-auto">
              {children}
           </motion.div>
        </div>
      </main>
    </div>
  );
};
