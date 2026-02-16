
import { Product, Sale, Tenant, User, UserRole, Customer, Employee, Transaction, InternalMessage, AppNotification, Campaign, DashboardStats } from '../types';

// التحقق مما إذا كان التطبيق يعمل داخل Electron
const isElectron = typeof window !== 'undefined' && (window as any).process && (window as any).process.type;
const ipc = isElectron ? (window as any).require('electron').ipcRenderer : null;

const STORAGE_KEYS = {
  TENANT: 'titan_tenant',
  USERS: 'titan_users',
  PRODUCTS: 'titan_products',
  SALES: 'titan_sales',
  EMPLOYEES: 'titan_employees',
  CUSTOMERS: 'titan_customers',
  TRANSACTIONS: 'titan_transactions',
  MESSAGES: 'titan_messages',
  TASKS: 'titan_tasks',
  CATEGORIES: 'titan_categories',
  UNITS: 'titan_units',
  NOTIFICATIONS: 'titan_notifications',
  CAMPAIGNS: 'titan_campaigns',
  EORDERS: 'titan_e_orders',
  PURCHASE_ORDERS: 'titan_purchase_orders',
  BRANCHES: 'titan_branches',
  QUOTES: 'titan_quotes',
  LOYALTY: 'titan_loyalty_settings',
  COUPONS: 'titan_coupons',
  ACCOUNTS: 'titan_accounts',
  CHATS: 'titan_chats',
  CUSTOMER_NOTES: 'titan_customer_notes',
  CHATBOT: 'titan_chatbot_config',
  REVIEWS: 'titan_reviews',
  CHART_OF_ACCOUNTS: 'titan_chart_of_accounts',
  ATTENDANCE: 'titan_attendance'
};

const getFromStorage = (key: string, defaultVal: string = '[]') => JSON.parse(localStorage.getItem(key) || defaultVal);
const saveToStorage = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new Event('db-change'));
};

// --- آلية المزامنة الأولية عند تشغيل الـ EXE ---
if (isElectron) {
  ipc.invoke('db-get-all').then((data: any) => {
    if (data.products?.length) {
      const parsedProducts = data.products.map((p: any) => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : []
      }));
      saveToStorage(STORAGE_KEYS.PRODUCTS, parsedProducts);
    }
    if (data.sales?.length) {
      const parsedSales = data.sales.map((s: any) => ({
        ...s,
        items: s.items ? JSON.parse(s.items) : []
      }));
      saveToStorage(STORAGE_KEYS.SALES, parsedSales);
    }
    if (data.customers?.length) saveToStorage(STORAGE_KEYS.CUSTOMERS, data.customers);
    if (data.tasks?.length) saveToStorage(STORAGE_KEYS.TASKS, data.tasks.map((t:any) => ({...t, completed: t.completed === 1})));
    console.log('Local SQLite data synced to UI successfully.');
  });
}

export const db = {
  getProducts: (): Product[] => getFromStorage(STORAGE_KEYS.PRODUCTS),

  addProduct: async (product: Product) => {
    const products = db.getProducts();
    products.push(product);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    if (isElectron) await ipc.invoke('db-save-product', product);
  },

  updateProduct: async (product: Product) => {
    const products = db.getProducts();
    const idx = products.findIndex(p => p.id === product.id);
    if (idx !== -1) {
      products[idx] = product;
      saveToStorage(STORAGE_KEYS.PRODUCTS, products);
      if (isElectron) await ipc.invoke('db-save-product', product);
    }
  },

  deleteProduct: (id: string) => {
    const products = db.getProducts().filter(p => p.id !== id);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  },

  updateProductStock: (id: string, qty: number, type: 'ADD' | 'REMOVE') => {
    let products = db.getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      products[idx].stock = type === 'REMOVE' ? Math.max(0, products[idx].stock - qty) : products[idx].stock + qty;
      saveToStorage(STORAGE_KEYS.PRODUCTS, products);
      if (isElectron) ipc.invoke('db-update-stock', { id, quantity: qty, type });
    }
  },

  // Fix: Missing adjustStock for stocktake
  adjustStock: (adjustments: {id: string, newStock: number}[]) => {
    const products = db.getProducts();
    adjustments.forEach(adj => {
      const idx = products.findIndex(p => p.id === adj.id);
      if(idx !== -1) products[idx].stock = adj.newStock;
    });
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  },

  // Fix: Missing transferStock
  transferStock: (productId: string, from: string, to: string, qty: number) => {
    db.updateProductStock(productId, qty, 'REMOVE');
    // In a multi-branch system, we would increment 'to' branch stock here
  },

  addSale: async (sale: Sale, updateInventory = true) => {
    const sales = db.getSales();
    sales.push(sale);
    saveToStorage(STORAGE_KEYS.SALES, sales);
    if (updateInventory) {
      sale.items.forEach(item => db.updateProductStock(item.id, item.quantity, 'REMOVE'));
    }
    if (isElectron) await ipc.invoke('db-save-sale', sale);
  },

  // Fix: Missing processReturn
  processReturn: (saleId: string, items: any[]) => {
    items.forEach(item => db.updateProductStock(item.id, item.qty, 'ADD'));
    db.addTransaction({
      id: Date.now().toString(),
      type: 'EXPENSE',
      category: 'مردودات مبيعات',
      amount: items.reduce((acc, i) => acc + (i.price * i.qty), 0),
      date: Date.now(),
      description: `مردودات فاتورة #${saleId}`
    });
  },

  getSales: (): Sale[] => getFromStorage(STORAGE_KEYS.SALES),
  getCustomers: (): Customer[] => getFromStorage(STORAGE_KEYS.CUSTOMERS),
  
  addCustomer: async (c: Customer) => {
    const customers = db.getCustomers();
    customers.push(c);
    saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
    if (isElectron) await ipc.invoke('db-save-customer', c);
  },

  // Fix: Missing deleteCustomer
  deleteCustomer: (id: string) => {
    const customers = db.getCustomers().filter(c => c.id !== id);
    saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
  },

  addTask: async (t: any) => {
    const ts = db.getTasks();
    ts.push(t);
    saveToStorage(STORAGE_KEYS.TASKS, ts);
    if (isElectron) await ipc.invoke('db-save-task', t);
  },

  updateTask: async (t: any) => {
    const ts = db.getTasks();
    const idx = ts.findIndex((x: any) => x.id === t.id);
    if(idx !== -1) {
      ts[idx] = t;
      saveToStorage(STORAGE_KEYS.TASKS, ts);
      if (isElectron) await ipc.invoke('db-save-task', t);
    }
  },

  // Fix: Missing deleteTask
  deleteTask: (id: string) => {
    const tasks = db.getTasks().filter((t: any) => t.id !== id);
    saveToStorage(STORAGE_KEYS.TASKS, tasks);
  },

  getTasks: () => getFromStorage(STORAGE_KEYS.TASKS),
  getTenant: (): Tenant => getFromStorage(STORAGE_KEYS.TENANT, '{}'),
  updateTenant: (t: Tenant) => saveToStorage(STORAGE_KEYS.TENANT, t),
  getUsers: (): User[] => getFromStorage(STORAGE_KEYS.USERS),

  // Fix: Missing deleteUser and updateUser
  deleteUser: (id: string) => {
    const users = db.getUsers().filter(u => u.id !== id);
    saveToStorage(STORAGE_KEYS.USERS, users);
  },
  updateUser: (user: User) => {
    const users = db.getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if(idx !== -1) { users[idx] = user; saveToStorage(STORAGE_KEYS.USERS, users); }
  },

  getEmployees: (): Employee[] => getFromStorage(STORAGE_KEYS.EMPLOYEES),
  
  // Fix: Missing addEmployee
  addEmployee: (emp: Employee) => { 
    const emps = db.getEmployees(); 
    emps.push(emp); 
    saveToStorage(STORAGE_KEYS.EMPLOYEES, emps); 
  },

  // Fix: Missing processPayroll
  processPayroll: (amount: number) => {
    db.addTransaction({
      id: Date.now().toString(),
      type: 'EXPENSE',
      category: 'رواتب',
      amount,
      date: Date.now(),
      description: 'مسير رواتب شهر مارس'
    });
  },

  // Fix: Missing addAttendance
  addAttendance: (entry: any) => { 
    const att = getFromStorage(STORAGE_KEYS.ATTENDANCE); 
    att.push(entry); 
    saveToStorage(STORAGE_KEYS.ATTENDANCE, att); 
  },

  getTransactions: (): Transaction[] => getFromStorage(STORAGE_KEYS.TRANSACTIONS),
  getMessages: (): InternalMessage[] => getFromStorage(STORAGE_KEYS.MESSAGES),
  getNotifications: (): AppNotification[] => getFromStorage(STORAGE_KEYS.NOTIFICATIONS),
  getUnreadNotificationCount: () => db.getNotifications().filter(n => !n.read).length,
  
  // Fix: Missing addNotification and markNotificationsRead
  addNotification: (n: any) => { 
    const notes = db.getNotifications(); 
    notes.push({ ...n, id: Date.now().toString(), date: Date.now(), read: false }); 
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notes); 
  },
  markNotificationsRead: () => {
    const notes = db.getNotifications().map(n => ({ ...n, read: true }));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notes);
  },

  getPendingSyncCount: () => 0,
  syncWithServer: async () => new Promise(res => setTimeout(res, 1000)),
  
  getStats: (): DashboardStats => {
    const sales = db.getSales();
    const products = db.getProducts();
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dailySales = sales.filter(s => s.date >= startOfDay).reduce((acc, s) => acc + s.total, 0);
    const lowStock = products.filter(p => p.stock <= p.minStockAlert).length;
    return {
      dailySales,
      monthlySales: dailySales * 25,
      lowStockCount: lowStock,
      totalOrders: sales.length,
      activeEmployees: 5,
      netProfit: dailySales * 0.3
    };
  },

  // ميثودات تكميلية للواجهة
  getCategories: () => getFromStorage(STORAGE_KEYS.CATEGORIES),
  // Fix: Missing Category CRUD
  addCategory: (name: string) => { const cats = db.getCategories(); cats.push({id: Date.now().toString(), name}); saveToStorage(STORAGE_KEYS.CATEGORIES, cats); },
  updateCategory: (id: string, name: string) => {
    const cats = db.getCategories();
    const idx = cats.findIndex((c: any) => c.id === id);
    if(idx !== -1) { cats[idx].name = name; saveToStorage(STORAGE_KEYS.CATEGORIES, cats); }
  },
  deleteCategory: (id: string) => {
    const cats = db.getCategories().filter((c: any) => c.id !== id);
    saveToStorage(STORAGE_KEYS.CATEGORIES, cats);
  },

  getUnits: () => getFromStorage(STORAGE_KEYS.UNITS),
  // Fix: Missing Unit CRUD
  addUnit: (name: string) => { const units = db.getUnits(); units.push({id: Date.now().toString(), name}); saveToStorage(STORAGE_KEYS.UNITS, units); },
  updateUnit: (id: string, name: string) => { 
    const units = db.getUnits();
    const idx = units.findIndex((u: any) => u.id === id);
    if(idx !== -1) { units[idx].name = name; saveToStorage(STORAGE_KEYS.UNITS, units); }
  },
  deleteUnit: (id: string) => { 
    const units = db.getUnits().filter((u: any) => u.id !== id);
    saveToStorage(STORAGE_KEYS.UNITS, units);
  },

  getAccounts: () => getFromStorage(STORAGE_KEYS.ACCOUNTS),
  // Fix: Missing addAccount
  addAccount: (acc: any) => {
     const chart = db.getChartOfAccounts();
     chart.push(acc);
     saveToStorage(STORAGE_KEYS.CHART_OF_ACCOUNTS, chart);
  },
  // Fix: Missing transferFunds
  transferFunds: (fromId: string, toId: string, amount: number) => {
    const accounts = db.getAccounts();
    const fromAcc = accounts.find((a: any) => a.id === fromId);
    const toAcc = accounts.find((a: any) => a.id === toId);
    if(fromAcc && toAcc && fromAcc.balance >= amount) {
      fromAcc.balance -= amount;
      toAcc.balance += amount;
      saveToStorage(STORAGE_KEYS.ACCOUNTS, accounts);
      return true;
    }
    return false;
  },

  getChartOfAccounts: () => getFromStorage(STORAGE_KEYS.CHART_OF_ACCOUNTS),
  
  getBranches: () => getFromStorage(STORAGE_KEYS.BRANCHES),
  // Fix: Missing addBranch
  addBranch: (b: any) => { const bs = db.getBranches(); bs.push(b); saveToStorage(STORAGE_KEYS.BRANCHES, bs); },

  getCoupons: () => getFromStorage(STORAGE_KEYS.COUPONS),
  // Fix: Missing addCoupon
  addCoupon: (c: any) => { const cs = db.getCoupons(); cs.push(c); saveToStorage(STORAGE_KEYS.COUPONS, cs); },

  getQuotes: () => getFromStorage(STORAGE_KEYS.QUOTES),
  // Fix: Missing addQuote and convertQuoteToSale
  addQuote: (q: any) => { const qs = db.getQuotes(); qs.push(q); saveToStorage(STORAGE_KEYS.QUOTES, qs); },
  convertQuoteToSale: (id: string) => {
    const quotes = db.getQuotes();
    const idx = quotes.findIndex((q: any) => q.id === id);
    if(idx !== -1) {
      quotes[idx].status = 'ACCEPTED';
      saveToStorage(STORAGE_KEYS.QUOTES, quotes);
    }
  },

  getLoyaltySettings: () => getFromStorage(STORAGE_KEYS.LOYALTY, '{}'),
  // Fix: Missing saveLoyaltySettings
  saveLoyaltySettings: (s: any) => saveToStorage(STORAGE_KEYS.LOYALTY, s),

  getChatbotConfig: () => getFromStorage(STORAGE_KEYS.CHATBOT, '{}'),
  // Fix: Missing saveChatbotConfig
  saveChatbotConfig: (c: any) => saveToStorage(STORAGE_KEYS.CHATBOT, c),

  getReviews: () => getFromStorage(STORAGE_KEYS.REVIEWS),
  // Fix: Missing updateReviewStatus
  updateReviewStatus: (id: string, status: string, reply?: string) => {
    const reviews = db.getReviews();
    const idx = reviews.findIndex((r: any) => r.id === id);
    if(idx !== -1) {
      reviews[idx].status = status;
      if(reply) reviews[idx].reply = reply;
      saveToStorage(STORAGE_KEYS.REVIEWS, reviews);
    }
  },

  getEOrders: () => getFromStorage(STORAGE_KEYS.EORDERS),
  // Fix: Missing addEOrder and updateEOrder
  addEOrder: (o: any) => { const os = db.getEOrders(); os.push(o); saveToStorage(STORAGE_KEYS.EORDERS, os); },
  updateEOrder: (order: any) => {
    const orders = db.getEOrders();
    const idx = orders.findIndex((o: any) => o.id === order.id);
    if(idx !== -1) { orders[idx] = order; saveToStorage(STORAGE_KEYS.EORDERS, orders); }
  },

  getPurchaseOrders: () => getFromStorage(STORAGE_KEYS.PURCHASE_ORDERS),
  // Fix: Missing addPurchaseOrder and receivePurchaseOrder
  addPurchaseOrder: (po: any) => { const pos = db.getPurchaseOrders(); pos.push(po); saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, pos); },
  receivePurchaseOrder: (id: string) => {
    const pos = db.getPurchaseOrders();
    const idx = pos.findIndex((o: any) => o.id === id);
    if(idx !== -1) {
      pos[idx].status = 'RECEIVED';
      saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, pos);
      pos[idx].items.forEach((item: any) => db.updateProductStock(item.productId, item.quantity, 'ADD'));
    }
  },

  getCustomerNotes: (cid: string) => getFromStorage(STORAGE_KEYS.CUSTOMER_NOTES).filter((n:any) => !cid || n.customerId === cid),
  // Fix: Missing addCustomerNote
  addCustomerNote: (note: any) => { const notes = getFromStorage(STORAGE_KEYS.CUSTOMER_NOTES); notes.push(note); saveToStorage(STORAGE_KEYS.CUSTOMER_NOTES, notes); },

  // Fix: Missing Campaigns
  getCampaigns: (): Campaign[] => getFromStorage(STORAGE_KEYS.CAMPAIGNS),
  addCampaign: (c: Campaign) => { const cs = db.getCampaigns(); cs.push(c); saveToStorage(STORAGE_KEYS.CAMPAIGNS, cs); },

  // Fix: Missing Chats
  getChats: () => getFromStorage(STORAGE_KEYS.CHATS, '[]'),
  updateChat: (chat: any) => {
    const chats = db.getChats();
    const idx = chats.findIndex((c: any) => c.id === chat.id);
    if(idx !== -1) { chats[idx] = chat; saveToStorage(STORAGE_KEYS.CHATS, chats); }
    else { chats.push(chat); saveToStorage(STORAGE_KEYS.CHATS, chats); }
  },

  // Fix: Missing Ticket stub
  addTicket: (t: any) => { console.log('Support Ticket Added:', t); },

  // Fix: Missing Backup/Restore
  createBackup: () => {
    const fullData: any = {};
    Object.values(STORAGE_KEYS).forEach(key => {
      fullData[key] = localStorage.getItem(key);
    });
    return JSON.stringify(fullData);
  },
  restoreBackup: (content: string) => {
    try {
      const data = JSON.parse(content);
      Object.keys(data).forEach(key => {
        if (data[key]) localStorage.setItem(key, data[key]);
      });
      window.dispatchEvent(new Event('db-change'));
      return true;
    } catch(e) { return false; }
  },
  
  // دوال الحفظ التقليدية للمتصفح
  addTransaction: (t: Transaction) => { const txs = db.getTransactions(); txs.push(t); saveToStorage(STORAGE_KEYS.TRANSACTIONS, txs); },
  addUser: (u: User) => { const us = db.getUsers(); us.push(u); saveToStorage(STORAGE_KEYS.USERS, us); },
  registerTenant: (storeName: string, ownerName: string, email: string, password: string): User => {
    const tenant: Tenant = { id: storeName.toLowerCase().replace(/\s/g, '-'), name: storeName, ownerName, email, phone: '', createdAt: Date.now(), subscriptionStatus: 'TRIAL', trialEndsAt: Date.now() + 7*24*60*60*1000, currency: 'SAR', taxRate: 0.15 };
    db.updateTenant(tenant);
    const newUser: User = { id: '1', username: email, name: ownerName, role: UserRole.ADMIN, storeId: tenant.id, password };
    db.addUser(newUser);
    return newUser;
  }
};
