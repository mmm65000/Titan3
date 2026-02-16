import { Product, Sale, Tenant, User, UserRole, Customer, Employee, Transaction, InternalMessage, AppNotification, Campaign } from '../types';

const STORAGE_KEYS = {
  TENANT: 'titan_tenant',
  USERS: 'titan_users',
  PRODUCTS: 'titan_products',
  SALES: 'titan_sales',
  CUSTOMERS: 'titan_customers',
  EMPLOYEES: 'titan_employees',
  TRANSACTIONS: 'titan_transactions',
  MESSAGES: 'titan_messages',
  PENDING_SYNC: 'titan_pending_sync',
  SYNC_QUEUE: 'titan_sync_queue',
  QUOTES: 'titan_quotes',
  PURCHASE_ORDERS: 'titan_purchase_orders',
  STOCK_MOVEMENTS: 'titan_stock_movements',
  ACCOUNTS: 'titan_accounts',
  CHART_OF_ACCOUNTS: 'titan_coa',
  BRANCHES: 'titan_branches',
  CUSTOMER_NOTES: 'titan_crm_notes',
  REVIEWS: 'titan_reviews',
  CHATBOT_CONFIG: 'titan_chatbot_config',
  E_ORDERS: 'titan_e_orders',
  NOTIFICATIONS: 'titan_notifications',
  TASKS: 'titan_tasks',
  CAMPAIGNS: 'titan_campaigns',
  COUPONS: 'titan_coupons',
  TICKETS: 'titan_support_tickets',
  CHATS: 'titan_chats',
  ATTENDANCE: 'titan_attendance',
  LOYALTY_SETTINGS: 'titan_loyalty_settings',
  UNITS: 'titan_units',       
  CATEGORIES: 'titan_categories' 
};

// Initial Seed Data
const seedData = () => {
  const now = Date.now();
  
  // Only seed if no tenant exists
  if (!localStorage.getItem(STORAGE_KEYS.TENANT)) {
    const trialEnd = now + (7 * 24 * 60 * 60 * 1000); // 7 Days
    
    // Tenant
    const tenant: Tenant = {
      id: 'demo-store',
      name: 'مؤسسة التاجر العصرية',
      ownerName: 'أحمد التاجر',
      email: 'ahmed@titan.deals',
      phone: '0500000000',
      createdAt: now,
      subscriptionStatus: 'TRIAL',
      trialEndsAt: trialEnd,
      currency: 'SAR',
      taxRate: 0.15
    };
    localStorage.setItem(STORAGE_KEYS.TENANT, JSON.stringify(tenant));

    // Users
    const users: User[] = [
      { id: '1', username: 'admin', name: 'المدير العام', role: UserRole.ADMIN, storeId: 'demo-store', password: 'password' },
      { id: '2', username: 'cashier', name: 'فهد الكاشير', role: UserRole.CASHIER, storeId: 'demo-store', password: 'password' },
      { id: '3', username: 'hr', name: 'سارة الموارد', role: UserRole.HR, storeId: 'demo-store', password: 'password' }
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Products
    const products: Product[] = [
      { 
        id: '1', name: 'ايفون 15 برو', barcode: '1001', price: 4500, cost: 4000, stock: 10, 
        category: 'الالكترونيات', subCategory: 'هواتف ذكية', unit: 'حبة', 
        minStockAlert: 5, image: 'https://picsum.photos/200/200' 
      },
      { 
        id: '2', name: 'سماعة ايربودز', barcode: '1002', price: 800, cost: 600, stock: 20, 
        category: 'الالكترونيات', subCategory: 'اكسسوارات', unit: 'حبة', 
        minStockAlert: 10, image: 'https://picsum.photos/201/201' 
      },
      { 
        id: '3', name: 'حليب المراعي 1L', barcode: '1003', price: 6, cost: 4, stock: 50, 
        category: 'مواد غذائية', subCategory: 'ألبان', unit: 'كرتون', expiryDate: now + (10 * 24 * 60 * 60 * 1000), 
        minStockAlert: 15, image: 'https://picsum.photos/202/202' 
      },
      { 
        id: '4', name: 'أرز بسمتي 5kg', barcode: '1004', price: 45, cost: 35, stock: 100, 
        category: 'مواد غذائية', subCategory: 'حبوب', unit: 'كيلو', expiryDate: now + (365 * 24 * 60 * 60 * 1000), 
        minStockAlert: 20, image: 'https://picsum.photos/203/203' 
      },
    ];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    
    // Master Data Seeding
    localStorage.setItem(STORAGE_KEYS.UNITS, JSON.stringify([
      { id: '1', name: 'حبة' },
      { id: '2', name: 'كيلو' },
      { id: '3', name: 'كرتون' },
      { id: '4', name: 'متر' },
      { id: '5', name: 'لتر' }
    ]));

    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([
      { id: '1', name: 'الالكترونيات' },
      { id: '2', name: 'مواد غذائية' },
      { id: '3', name: 'ملابس' },
      { id: '4', name: 'خدمات' }
    ]));

    // Customers
    const customers: Customer[] = [
      { id: '1', name: 'خالد محمد', phone: '0555555555', email: 'khaled@email.com', loyaltyPoints: 150, totalSpent: 4500, lastVisit: now - 86400000, status: 'ACTIVE' },
      { id: '2', name: 'منى العلي', phone: '0566666666', email: 'mona@email.com', loyaltyPoints: 300, totalSpent: 9000, lastVisit: now - 172800000, status: 'ACTIVE' },
    ];
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));

    // Employees
    const employees: Employee[] = [
      { id: '1', name: 'فهد الكاشير', role: 'كاشير', phone: '0599999999', salary: 3500, joinDate: now - 31536000000, status: 'ACTIVE' },
      { id: '2', name: 'سارة الموارد', role: 'مدير HR', phone: '0588888888', salary: 6000, joinDate: now - 15768000000, status: 'ACTIVE' },
    ];
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));

    // Transactions
    const transactions: Transaction[] = [
      { id: '1', type: 'EXPENSE', category: 'إيجار', amount: 5000, date: now - 2592000000, description: 'إيجار المحل لشهر يناير' },
      { id: '2', type: 'EXPENSE', category: 'كهرباء', amount: 450, date: now - 1200000000, description: 'فاتورة الكهرباء' },
    ];
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));

    // Messages
    const messages: InternalMessage[] = [
      { id: '1', from: 'المدير العام', content: 'اجتماع هام غداً الساعة 10 صباحاً لمناقشة أهداف الربع الأول.', date: now, isUrgent: true },
      { id: '2', from: 'النظام', content: 'تم تحديث سياسة الخصوصية.', date: now - 86400000, isUrgent: false },
    ];
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));

    // Treasury Accounts
    const accounts = [
      { id: '1', name: 'الصندوق الرئيسي (كاش)', type: 'CASH', balance: 15400 },
      { id: '2', name: 'بنك الراجحي', type: 'BANK', balance: 85000 },
      { id: '3', name: 'عهدة الكاشير', type: 'DRAWER', balance: 500 }
    ];
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));

    // Branches
    const branches = [
      { id: '1', name: 'الفرع الرئيسي', type: 'BRANCH', location: 'الرياض - طريق الملك فهد', stockValue: 450000, staff: 12, status: 'ACTIVE' },
      { id: '2', name: 'مستودع الشرق', type: 'WAREHOUSE', location: 'الدمام - المنطقة الصناعية', stockValue: 1200000, staff: 4, status: 'ACTIVE' },
    ];
    localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify(branches));

    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.STOCK_MOVEMENTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, '0');
    localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, '[]');
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_NOTES, '[]');
    localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, '[]');
    localStorage.setItem(STORAGE_KEYS.TICKETS, '[]');
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, '[]');
    
    // Seed Coupons
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify([
      { id: '1', code: 'SUMMER2024', discount: 15, type: 'PERCENTAGE', expiry: '2024-06-30', usageCount: 45, status: 'ACTIVE' },
      { id: '2', code: 'WELCOME50', discount: 50, type: 'FIXED', expiry: '2024-12-31', usageCount: 12, status: 'ACTIVE' },
    ]));

    // Seed Chats
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify([
      { 
        id: '1', name: 'خالد محمد', time: '10:30 AM', platform: 'WHATSAPP', unread: 2,
        messages: [{ id: 1, text: 'هل يتوفر المنتج باللون الأسود؟', isUser: false, time: '10:30 AM' }]
      },
      { 
        id: '2', name: 'منى العلي', time: '09:15 AM', platform: 'INSTAGRAM', unread: 0,
        messages: [{ id: 1, text: 'شكراً لكم على سرعة التوصيل', isUser: false, time: '09:15 AM' }]
      }
    ]));

    localStorage.setItem(STORAGE_KEYS.LOYALTY_SETTINGS, JSON.stringify({
        pointsPerCurrency: 1,
        redemptionRate: 0.1
    }));

    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify([
      { id: '1', productId: '1', customer: 'عبدالله', rating: 5, comment: 'جهاز ممتاز وتوصيل سريع', date: now - 1000000, status: 'PUBLISHED' },
      { id: '2', productId: '3', customer: 'أميرة', rating: 4, comment: 'تغليف جيد', date: now - 500000, status: 'PENDING' }
    ]));
    
    // Notifications Seed
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([
      { id: '1', title: 'مرحباً بك في تايتن', message: 'تم إعداد النظام بنجاح. ابدأ بإضافة منتجاتك.', type: 'SUCCESS', date: now, read: false }
    ]));

    // Tasks Seed
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([
      { id: '1', text: 'مراجعة تقرير الجرد اليومي', completed: true, priority: 'HIGH', dueTime: '10:00 AM' },
      { id: '2', text: 'اعتماد طلبات الشراء المعلقة', completed: false, priority: 'HIGH', dueTime: '02:00 PM' },
      { id: '3', text: 'تجهيز عرض أسعار لشركة الأفق', completed: false, priority: 'NORMAL', dueTime: '04:00 PM' },
    ]));

    // Chart of Accounts Seed
    const coa = [
      { id: '1', code: '1000', name: 'الأصول', type: 'ASSET', children: [
        { id: '11', code: '1100', name: 'الأصول المتداولة', type: 'ASSET', children: [
           { id: '111', code: '1101', name: 'النقدية بالخزينة', balance: 15400 },
           { id: '112', code: '1102', name: 'البنك', balance: 85000 }
        ]}
      ]},
      { id: '2', code: '2000', name: 'الخصوم', type: 'LIABILITY', children: [
        { id: '21', code: '2100', name: 'الموردين', balance: 5000 }
      ]},
      { id: '3', code: '3000', name: 'حقوق الملكية', type: 'EQUITY', children: [
        { id: '31', code: '3100', name: 'رأس المال', balance: 100000 }
      ]},
      { id: '4', code: '4000', name: 'الإيرادات', type: 'INCOME', children: [
        { id: '41', code: '4100', name: 'مبيعات المنتجات', balance: 25000 }
      ]},
      { id: '5', code: '5000', name: 'المصروفات', type: 'EXPENSE', children: [
        { id: '51', code: '5100', name: 'الرواتب', balance: 12000 },
        { id: '52', code: '5200', name: 'الإيجار', balance: 5000 }
      ]},
    ];
    localStorage.setItem(STORAGE_KEYS.CHART_OF_ACCOUNTS, JSON.stringify(coa));
  }

  // Seed E-Orders if missing
  if (!localStorage.getItem(STORAGE_KEYS.E_ORDERS)) {
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
    const items = products.length > 0 ? [{...products[0], quantity: 1}] : [];
    
    const orders = [
      { 
        id: 'ORD-5501', 
        customer: 'سارة أحمد', 
        phone: '0551234567',
        location: 'الرياض - حي الملز',
        date: Date.now() - 86400000, 
        total: items.reduce((sum: number, i: any) => sum + i.price, 0), 
        status: 'PENDING', 
        items: items
      }
    ];
    localStorage.setItem(STORAGE_KEYS.E_ORDERS, JSON.stringify(orders));
  }
};

seedData();

// Helper to track sync
const addToSyncQueue = (action: string, payload: any) => {
  const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE) || '[]');
  queue.push({ id: Date.now() + Math.random(), action, payload, timestamp: Date.now() });
  localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));

  const current = parseInt(localStorage.getItem(STORAGE_KEYS.PENDING_SYNC) || '0');
  localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, (current + 1).toString());
  
  // Dispatch event for UI updates
  window.dispatchEvent(new Event('db-change'));
};

const sendBrowserNotification = (title: string, body: string, type: string = 'INFO') => {
  if (!("Notification" in window)) return;
  
  // Only send if permission is explicitly granted. 
  // We do NOT request permission here to avoid blocking background threads.
  if (Notification.permission === "granted") {
    new Notification(title, { 
      body,
      icon: '/vite.svg', // Placeholder icon
      tag: 'titan-erp' 
    });
  }
  
  if (type === 'WARNING' || type === 'ERROR') {
    playAlertSound();
  }
};

const playAlertSound = () => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (e) {
    // Ignore audio errors (e.g. user hasn't interacted with page)
  }
};

export const db = {
  // --- Registration & Tenant Management ---
  registerTenant: (storeName: string, ownerName: string, email: string, password: string): User => {
    // 1. Reset Local Storage (Clear previous demo data)
    localStorage.clear();

    const now = Date.now();
    const trialEnd = now + (7 * 24 * 60 * 60 * 1000); // 7 Days Trial
    const slug = storeName.toLowerCase().replace(/[^a-z0-9]/g, '-'); // Create safe slug

    // 2. Create Tenant
    const tenant: Tenant = {
      id: slug,
      name: storeName,
      ownerName: ownerName,
      email: email,
      phone: '',
      createdAt: now,
      subscriptionStatus: 'TRIAL',
      trialEndsAt: trialEnd,
      currency: 'SAR',
      taxRate: 0.15
    };
    localStorage.setItem(STORAGE_KEYS.TENANT, JSON.stringify(tenant));

    // 3. Create Admin User
    const adminUser: User = {
      id: 'admin',
      username: email, // Use email as username
      name: ownerName,
      role: UserRole.ADMIN,
      storeId: slug,
      password: password
    };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([adminUser]));

    // 4. Initialize Empty Tables (to avoid undefined errors)
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, '[]');
    localStorage.setItem(STORAGE_KEYS.SALES, '[]');
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, '[]');
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, '[]');
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, '[]');
    localStorage.setItem(STORAGE_KEYS.MESSAGES, '[]');
    localStorage.setItem(STORAGE_KEYS.TASKS, '[]');
    localStorage.setItem(STORAGE_KEYS.CHATS, '[]');
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([{
      id: 'welcome',
      title: `مرحباً بك في متجرك ${storeName}`,
      message: 'تم تفعيل الفترة التجريبية لمدة 7 أيام. ابدأ بإضافة منتجاتك!',
      type: 'SUCCESS',
      date: now,
      read: false
    }]));
    
    // 5. Seed essential Master Data (IMPORTANT: Do not leave empty)
    localStorage.setItem(STORAGE_KEYS.UNITS, JSON.stringify([{ id: '1', name: 'قطعة' }, { id: '2', name: 'خدمة' }]));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([{ id: '1', name: 'عام' }]));
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify([
      { id: '1', name: 'الصندوق الرئيسي (كاش)', type: 'CASH', balance: 0 },
      { id: '2', name: 'البنك', type: 'BANK', balance: 0 }
    ]));
    localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify([
      { id: '1', name: 'الفرع الرئيسي', type: 'BRANCH', location: 'الرئيسي', stockValue: 0, staff: 1, status: 'ACTIVE' }
    ]));
    
    return adminUser;
  },

  // --- Core Getters ---
  getTenant: (): Tenant => JSON.parse(localStorage.getItem(STORAGE_KEYS.TENANT) || '{}'),
  
  updateTenant: (tenant: Tenant) => {
    localStorage.setItem(STORAGE_KEYS.TENANT, JSON.stringify(tenant));
    addToSyncQueue('UPDATE_TENANT', tenant);
  },

  // --- Notifications ---
  getNotifications: (): AppNotification[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]').reverse(),
  
  addNotification: (notification: Omit<AppNotification, 'id' | 'date' | 'read'>) => {
    const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    const newNote: AppNotification = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      date: Date.now(),
      read: false,
      ...notification
    };
    notifications.push(newNote);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    window.dispatchEvent(new Event('db-change')); // Trigger UI update
    
    // Trigger Browser Notification & Sound
    sendBrowserNotification(newNote.title, newNote.message, newNote.type);
  },

  markNotificationsRead: () => {
    const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    const updated = notifications.map((n: any) => ({ ...n, read: true }));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated)); 
    window.dispatchEvent(new Event('db-change'));
  },

  getUnreadNotificationCount: (): number => {
    const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    return notifications.filter((n: any) => !n.read).length;
  },

  // --- Tasks ---
  getTasks: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]'),
  
  addTask: (task: any) => {
    const tasks = db.getTasks();
    tasks.push(task);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    addToSyncQueue('ADD_TASK', task);
  },

  updateTask: (task: any) => {
    let tasks = db.getTasks();
    tasks = tasks.map((t: any) => t.id === task.id ? task : t);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    addToSyncQueue('UPDATE_TASK', task);
  },

  deleteTask: (id: string) => {
    let tasks = db.getTasks();
    tasks = tasks.filter((t: any) => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    addToSyncQueue('DELETE_TASK', {id});
  },

  // --- User Management ---
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  
  addUser: (user: User) => {
    const users = db.getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    addToSyncQueue('ADD_USER', user);
  },

  updateUser: (user: User) => {
    let users = db.getUsers();
    users = users.map(u => u.id === user.id ? user : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    addToSyncQueue('UPDATE_USER', user);
  },

  deleteUser: (id: string) => {
    let users = db.getUsers();
    users = users.filter(u => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    addToSyncQueue('DELETE_USER', { id });
  },

  getProducts: (): Product[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]'),
  getCustomers: (): Customer[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOMERS) || '[]'),
  getEmployees: (): Employee[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES) || '[]'),
  getTransactions: (): Transaction[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]'),
  getMessages: (): InternalMessage[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]'),
  getQuotes: (): any[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.QUOTES) || '[]'),
  getPurchaseOrders: (): any[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PURCHASE_ORDERS) || '[]'),
  getAccounts: (): any[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.ACCOUNTS) || '[]'),
  getSales: (): Sale[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]'),
  getPendingSyncCount: (): number => parseInt(localStorage.getItem(STORAGE_KEYS.PENDING_SYNC) || '0'),
  
  // --- E-Orders ---
  getEOrders: (): any[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.E_ORDERS) || '[]'),
  
  addEOrder: (order: any) => {
    const orders = db.getEOrders();
    orders.push(order);
    localStorage.setItem(STORAGE_KEYS.E_ORDERS, JSON.stringify(orders));
    
    db.addNotification({
        title: 'طلب جديد من المتجر',
        message: `تم استلام طلب جديد بقيمة ${order.total} ر.س`,
        type: 'SUCCESS',
        link: '/e-orders'
    });
    
    addToSyncQueue('ADD_EORDER', order);
  },

  updateEOrder: (order: any) => {
    let orders = db.getEOrders();
    orders = orders.map((o: any) => o.id === order.id ? order : o);
    localStorage.setItem(STORAGE_KEYS.E_ORDERS, JSON.stringify(orders));
    addToSyncQueue('UPDATE_EORDER', order);
  },

  // --- Marketing Campaigns ---
  getCampaigns: (): Campaign[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.CAMPAIGNS) || '[]'),
  
  addCampaign: (campaign: Campaign) => {
    const campaigns = db.getCampaigns();
    campaigns.push(campaign);
    localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
    addToSyncQueue('ADD_CAMPAIGN', campaign);
  },

  // --- Coupons ---
  getCoupons: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.COUPONS) || '[]'),
  addCoupon: (coupon: any) => {
    const coupons = db.getCoupons();
    coupons.push(coupon);
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(coupons));
    addToSyncQueue('ADD_COUPON', coupon);
  },

  // --- Chats (Inbox) ---
  getChats: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATS) || '[]'),
  updateChat: (chat: any) => {
    let chats = db.getChats();
    chats = chats.map((c: any) => c.id === chat.id ? chat : c);
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    addToSyncQueue('UPDATE_CHAT', chat);
  },

  // --- Support Tickets ---
  getTickets: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || '[]'),
  addTicket: (ticket: any) => {
    const tickets = db.getTickets();
    tickets.push(ticket);
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
    addToSyncQueue('ADD_TICKET', ticket);
  },

  // --- Attendance ---
  getAttendance: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || '[]'),
  addAttendance: (entry: any) => {
    const att = db.getAttendance();
    att.push(entry);
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(att));
    addToSyncQueue('ADD_ATTENDANCE', entry);
  },

  // --- Loyalty Settings ---
  getLoyaltySettings: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.LOYALTY_SETTINGS) || '{}'),
  saveLoyaltySettings: (settings: any) => {
    localStorage.setItem(STORAGE_KEYS.LOYALTY_SETTINGS, JSON.stringify(settings));
    addToSyncQueue('UPDATE_LOYALTY_SETTINGS', settings);
  },

  // --- Chatbot Config ---
  getChatbotConfig: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATBOT_CONFIG) || '{}'),
  saveChatbotConfig: (config: any) => {
    localStorage.setItem(STORAGE_KEYS.CHATBOT_CONFIG, JSON.stringify(config));
    addToSyncQueue('UPDATE_CHATBOT', config);
  },

  // --- Master Data (Units & Categories) ---
  getUnits: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.UNITS) || '[]'),
  addUnit: (name: string) => {
    const units = db.getUnits();
    units.push({ id: Date.now().toString(), name });
    localStorage.setItem(STORAGE_KEYS.UNITS, JSON.stringify(units));
  },
  updateUnit: (id: string, name: string) => {
    let units = db.getUnits();
    units = units.map((u: any) => u.id === id ? { ...u, name } : u);
    localStorage.setItem(STORAGE_KEYS.UNITS, JSON.stringify(units));
  },
  deleteUnit: (id: string) => {
    let units = db.getUnits();
    units = units.filter((u: any) => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.UNITS, JSON.stringify(units));
  },

  getCategories: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]'),
  addCategory: (name: string) => {
    const cats = db.getCategories();
    cats.push({ id: Date.now().toString(), name });
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats));
  },
  updateCategory: (id: string, name: string) => {
    let cats = db.getCategories();
    cats = cats.map((c: any) => c.id === id ? { ...c, name } : c);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats));
  },
  deleteCategory: (id: string) => {
    let cats = db.getCategories();
    cats = cats.filter((c: any) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats));
  },

  // --- Backup & Restore ---
  createBackup: () => {
    const backup: any = {};
    Object.values(STORAGE_KEYS).forEach(key => {
      backup[key] = localStorage.getItem(key);
    });
    return JSON.stringify(backup);
  },

  restoreBackup: (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      Object.keys(data).forEach(key => {
        if (data[key]) localStorage.setItem(key, data[key]);
      });
      window.location.reload();
      return true;
    } catch (e) {
      console.error("Restore failed", e);
      return false;
    }
  },

  // --- CRM Notes ---
  getCustomerNotes: (customerId: string) => {
    const allNotes = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOMER_NOTES) || '[]');
    if (!customerId) return allNotes;
    return allNotes.filter((n: any) => n.customerId === customerId);
  },

  addCustomerNote: (note: any) => {
    const allNotes = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOMER_NOTES) || '[]');
    allNotes.push(note);
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_NOTES, JSON.stringify(allNotes));
    addToSyncQueue('ADD_NOTE', note);
  },

  // --- Reviews ---
  getReviews: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '[]'),
  updateReviewStatus: (id: string, status: string, reply?: string) => {
    let reviews = db.getReviews();
    reviews = reviews.map((r: any) => r.id === id ? { ...r, status, reply } : r);
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
  },

  // --- Chart of Accounts ---
  getChartOfAccounts: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CHART_OF_ACCOUNTS) || '[]'),
  
  addAccount: (account: any) => {
    const coa = db.getChartOfAccounts();
    // Simplified logic: Just pushing to root or finding parent (requires traversal)
    if(account.parentId) {
       // recursive find and push (omitted for brevity)
    } else {
       coa.push(account);
    }
    localStorage.setItem(STORAGE_KEYS.CHART_OF_ACCOUNTS, JSON.stringify(coa));
  },

  // --- Branches ---
  getBranches: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.BRANCHES) || '[]'),
  addBranch: (branch: any) => {
    const branches = db.getBranches();
    branches.push(branch);
    localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify(branches));
    addToSyncQueue('ADD_BRANCH', branch);
  },

  syncWithServer: async (): Promise<number> => {
    return new Promise((resolve) => {
      const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE) || '[]');
      const count = queue.length;
      if (count === 0) { resolve(0); return; }
      setTimeout(() => {
        localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, '0');
        localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, '[]');
        window.dispatchEvent(new Event('db-change'));
        resolve(count);
      }, 1500); 
    });
  },

  getProductByBarcode: (barcode: string): Product | undefined => {
    const products = db.getProducts();
    return products.find(p => p.barcode === barcode);
  },

  addProduct: (product: Product) => {
    const products = db.getProducts();
    products.push(product);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    addToSyncQueue('ADD_PRODUCT', product);
  },

  updateProduct: (product: Product) => {
    let products = db.getProducts();
    const oldProduct = products.find(p => p.id === product.id);
    products = products.map(p => p.id === product.id ? product : p);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    addToSyncQueue('UPDATE_PRODUCT', product);

    // Check Stock Level on Update
    if (product.stock <= product.minStockAlert && (!oldProduct || oldProduct.stock > product.minStockAlert)) {
      db.addNotification({
        title: 'تنبيه مخزون منخفض',
        message: `المنتج "${product.name}" وصل للحد الأدنى (${product.stock} قطعة)`,
        type: 'WARNING',
        link: '/inventory'
      });
    }
  },

  deleteProduct: (id: string) => {
    let products = db.getProducts();
    products = products.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    addToSyncQueue('DELETE_PRODUCT', { id });
  },

  adjustStock: (adjustments: { id: string, newStock: number }[]) => {
    let products = db.getProducts();
    adjustments.forEach(adj => {
      const idx = products.findIndex(p => p.id === adj.id);
      if (idx !== -1) {
        const oldStock = products[idx].stock;
        products[idx].stock = adj.newStock;
        
        // Alert Check
        if (oldStock > products[idx].minStockAlert && adj.newStock <= products[idx].minStockAlert) {
           db.addNotification({
            title: 'تنبيه مخزون منخفض',
            message: `المنتج "${products[idx].name}" وصل للحد الأدنى بعد الجرد (${adj.newStock} قطعة)`,
            type: 'WARNING',
            link: '/inventory'
          });
        }
      }
    });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    db.addTransaction({
      id: `ADJ-${Date.now()}`,
      type: 'EXPENSE',
      category: 'تسوية مخزون',
      amount: 0, 
      date: Date.now(),
      description: `تسوية مخزون لعدد ${adjustments.length} أصناف`
    });
    addToSyncQueue('ADJUST_STOCK', adjustments);
  },

  addCustomer: (customer: Customer) => {
    const customers = db.getCustomers();
    customers.push(customer);
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    addToSyncQueue('ADD_CUSTOMER', customer);
  },

  updateCustomer: (customer: Customer) => {
    let customers = db.getCustomers();
    customers = customers.map(c => c.id === customer.id ? customer : c);
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    addToSyncQueue('UPDATE_CUSTOMER', customer);
  },

  deleteCustomer: (id: string) => {
    let customers = db.getCustomers();
    customers = customers.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    addToSyncQueue('DELETE_CUSTOMER', { id });
  },

  addEmployee: (emp: Employee) => {
    const employees = db.getEmployees();
    employees.push(emp);
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
    addToSyncQueue('ADD_EMPLOYEE', emp);
  },

  updateEmployee: (emp: Employee) => {
    let employees = db.getEmployees();
    employees = employees.map(e => e.id === emp.id ? emp : e);
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
    addToSyncQueue('UPDATE_EMPLOYEE', emp);
  },

  processPayroll: (totalAmount: number) => {
    db.addTransaction({
      id: `PAYROLL-${Date.now()}`,
      type: 'EXPENSE',
      category: 'رواتب وأجور',
      amount: totalAmount,
      date: Date.now(),
      description: 'مسير رواتب الشهر الحالي'
    });
    let accounts = db.getAccounts();
    const mainAccountIdx = accounts.findIndex((a: any) => a.id === '1');
    if (mainAccountIdx !== -1) {
      accounts[mainAccountIdx].balance -= totalAmount;
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    }
    addToSyncQueue('PROCESS_PAYROLL', { amount: totalAmount });
  },

  addTransaction: (tx: Transaction) => {
    const txs = db.getTransactions();
    txs.push(tx);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txs));
    let accounts = db.getAccounts();
    const mainAccountIdx = accounts.findIndex((a: any) => a.id === '1');
    if (mainAccountIdx !== -1) {
      if (tx.type === 'INCOME') accounts[mainAccountIdx].balance += tx.amount;
      else accounts[mainAccountIdx].balance -= tx.amount;
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    }
    addToSyncQueue('ADD_TRANSACTION', tx);
  },

  transferFunds: (fromId: string, toId: string, amount: number) => {
    let accounts = db.getAccounts();
    const fromIdx = accounts.findIndex((a: any) => a.id === fromId);
    const toIdx = accounts.findIndex((a: any) => a.id === toId);

    if (fromIdx !== -1 && toIdx !== -1 && accounts[fromIdx].balance >= amount) {
      accounts[fromIdx].balance -= amount;
      accounts[toIdx].balance += amount;
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
      addToSyncQueue('TRANSFER_FUNDS', { fromId, toId, amount });
      return true;
    }
    return false;
  },

  updateProductStock: (id: string, qty: number, type: 'ADD' | 'REMOVE') => {
    let products = db.getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      const oldStock = products[idx].stock;
      if (type === 'REMOVE') {
        products[idx].stock = Math.max(0, products[idx].stock - qty);
        // Alert Logic
        if (products[idx].stock <= products[idx].minStockAlert && oldStock > products[idx].minStockAlert) {
            db.addNotification({
                title: 'تنبيه مخزون منخفض',
                message: `المنتج "${products[idx].name}" وصل للحد الأدنى (${products[idx].stock})`,
                type: 'WARNING',
                link: '/inventory'
            });
        }
      } else {
        products[idx].stock += qty;
      }
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    }
  },

  addSale: (sale: Sale, updateInventory = true) => {
    const sales = JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]');
    sales.push(sale);
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
    
    // Deduct stock if requested
    if (updateInventory) {
      sale.items.forEach(item => {
        db.updateProductStock(item.id, item.quantity, 'REMOVE');
      });
    }

    const tx: Transaction = {
      id: `TX-${sale.id}`,
      type: 'INCOME',
      category: 'مبيعات',
      amount: sale.total,
      date: sale.date,
      description: `فاتورة مبيعات رقم ${sale.id}`,
      reference: sale.id
    };
    db.addTransaction(tx);
    addToSyncQueue('ADD_SALE', sale);
  },

  addQuote: (quote: any) => {
    const quotes = db.getQuotes();
    quotes.push(quote);
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(quotes));
    addToSyncQueue('ADD_QUOTE', quote);
  },
  
  convertQuoteToSale: (quoteId: string) => {
    const quotes = db.getQuotes();
    const quoteIdx = quotes.findIndex(q => q.id === quoteId);
    if (quoteIdx === -1) return;
    quotes[quoteIdx].status = 'ACCEPTED';
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(quotes));
    const quote = quotes[quoteIdx];
    const sale: Sale = {
      id: Date.now().toString(),
      date: Date.now(),
      items: quote.items,
      subtotal: quote.subtotal || quote.total * 0.85,
      tax: quote.tax || quote.total * 0.15,
      discount: 0,
      total: quote.total,
      paymentMethod: 'CASH', 
      cashierId: 'admin'
    };
    // Stock is deducted by default in addSale
    db.addSale(sale);
  },

  addPurchaseOrder: (po: any) => {
    const pos = db.getPurchaseOrders();
    pos.push(po);
    localStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify(pos));
    addToSyncQueue('ADD_PO', po);
  },

  receivePurchaseOrder: (poId: string) => {
    let pos = db.getPurchaseOrders();
    const idx = pos.findIndex(p => p.id === poId);
    if (idx !== -1 && pos[idx].status !== 'RECEIVED') {
      pos[idx].status = 'RECEIVED';
      localStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify(pos));
      pos[idx].items.forEach((item: any) => {
         db.updateProductStock(item.productId, item.quantity, 'ADD');
      });
      db.addTransaction({
        id: `EXP-PO-${poId}`,
        type: 'EXPENSE',
        category: 'مشتريات',
        amount: pos[idx].total,
        date: Date.now(),
        description: `أمر شراء رقم ${poId}`
      });
    }
  },

  transferStock: (productId: string, fromBranch: string, toBranch: string, qty: number) => {
    const movements = JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK_MOVEMENTS) || '[]');
    movements.push({
       id: Date.now().toString(),
       productId, fromBranch, toBranch, qty, date: Date.now()
    });
    localStorage.setItem(STORAGE_KEYS.STOCK_MOVEMENTS, JSON.stringify(movements));
    addToSyncQueue('TRANSFER_STOCK', { productId, fromBranch, toBranch, qty });
  },

  processReturn: (saleId: string, itemsToReturn: any[]) => {
     let refundTotal = 0;
     itemsToReturn.forEach(item => {
        db.updateProductStock(item.id, item.qty, 'ADD');
        refundTotal += (item.price * item.qty);
     });
     db.addTransaction({
       id: `REF-${saleId}-${Date.now()}`,
       type: 'EXPENSE',
       category: 'مردودات مبيعات',
       amount: refundTotal,
       date: Date.now(),
       description: `استرجاع من فاتورة رقم ${saleId}`
     });
  },

  getStats: () => {
    const sales: Sale[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]');
    const products: Product[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
    const employees: Employee[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES) || '[]');
    const transactions: Transaction[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]');
    
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    // Fix: Added initial value (0) to reduce to prevent crashes on empty arrays
    const dailySales = sales.filter(s => s.date >= startOfDay).reduce((acc, s) => acc + s.total, 0);
    const monthlySales = sales.filter(s => s.date >= startOfMonth).reduce((acc, s) => acc + s.total, 0);
    const lowStock = products.filter(p => p.stock <= p.minStockAlert).length;
    const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'EXPENSE').reduce((acc, t) => acc + t.amount, 0);

    return { 
      dailySales, 
      monthlySales, 
      lowStockCount: lowStock, 
      totalOrders: sales.length,
      activeEmployees: employees.filter(e => e.status === 'ACTIVE').length,
      netProfit: totalIncome - totalExpense
    };
  }
};