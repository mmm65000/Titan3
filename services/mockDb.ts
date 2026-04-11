
import { Product, Sale, Tenant, User, UserRole, Customer, Employee, Transaction, InternalMessage, AppNotification, Campaign, DashboardStats } from '../types';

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

const getFromStorage = (key: string, defaultVal: string = '[]') => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : JSON.parse(defaultVal);
  } catch (e) {
    console.error(`Error reading from storage: ${key}`, e);
    return JSON.parse(defaultVal);
  }
};

const saveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('db-change'));
  } catch (e) {
    console.error(`Error saving to storage: ${key}`, e);
  }
};

export const db = {
  getProducts: (): Product[] => getFromStorage(STORAGE_KEYS.PRODUCTS),

  addProduct: (product: Product) => {
    const products = db.getProducts();
    products.push(product);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  },

  updateProduct: (product: Product) => {
    const products = db.getProducts();
    const idx = products.findIndex(p => p.id === product.id);
    if (idx !== -1) {
      products[idx] = product;
      saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    }
  },

  deleteProduct: (id: string) => {
    const products = db.getProducts().filter(p => p.id !== id);
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  },

  updateProductStock: (id: string, qty: number, type: 'ADD' | 'REMOVE') => {
    const products = db.getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      products[idx].stock = type === 'REMOVE' ? Math.max(0, products[idx].stock - qty) : products[idx].stock + qty;
      saveToStorage(STORAGE_KEYS.PRODUCTS, products);
    }
  },

  adjustStock: (adjustments: {id: string, newStock: number}[]) => {
    const products = db.getProducts();
    adjustments.forEach(adj => {
      const idx = products.findIndex(p => p.id === adj.id);
      if(idx !== -1) products[idx].stock = adj.newStock;
    });
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  },

  transferStock: (productId: string, from: string, to: string, qty: number) => {
    db.updateProductStock(productId, qty, 'REMOVE');
    // In a multi-branch system, we would increment 'to' branch stock here
  },

  addSale: (sale: Sale, updateInventory = true) => {
    const sales = db.getSales();
    sales.push(sale);
    saveToStorage(STORAGE_KEYS.SALES, sales);
    if (updateInventory) {
      sale.items.forEach(item => db.updateProductStock(item.id, item.quantity, 'REMOVE'));
    }
  },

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
  
  addCustomer: (c: Customer) => {
    const customers = db.getCustomers();
    customers.push(c);
    saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
  },

  deleteCustomer: (id: string) => {
    const customers = db.getCustomers().filter(c => c.id !== id);
    saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
  },

  addTask: (t: any) => {
    const ts = db.getTasks();
    ts.push(t);
    saveToStorage(STORAGE_KEYS.TASKS, ts);
  },

  updateTask: (t: any) => {
    const ts = db.getTasks();
    const idx = ts.findIndex((x: any) => x.id === t.id);
    if(idx !== -1) {
      ts[idx] = t;
      saveToStorage(STORAGE_KEYS.TASKS, ts);
    }
  },

  deleteTask: (id: string) => {
    const tasks = db.getTasks().filter((t: any) => t.id !== id);
    saveToStorage(STORAGE_KEYS.TASKS, tasks);
  },

  getTasks: () => getFromStorage(STORAGE_KEYS.TASKS),
  getTenant: (): Tenant => getFromStorage(STORAGE_KEYS.TENANT, '{}'),
  updateTenant: (t: Tenant) => saveToStorage(STORAGE_KEYS.TENANT, t),
  getUsers: (): User[] => getFromStorage(STORAGE_KEYS.USERS),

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
  
  addEmployee: (emp: Employee) => { 
    const emps = db.getEmployees(); 
    emps.push(emp); 
    saveToStorage(STORAGE_KEYS.EMPLOYEES, emps); 
  },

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

  addAttendance: (entry: any) => { 
    const att = getFromStorage(STORAGE_KEYS.ATTENDANCE); 
    att.push(entry); 
    saveToStorage(STORAGE_KEYS.ATTENDANCE, att); 
  },

  getTransactions: (): Transaction[] => getFromStorage(STORAGE_KEYS.TRANSACTIONS),
  getMessages: (): InternalMessage[] => getFromStorage(STORAGE_KEYS.MESSAGES),
  getNotifications: (): AppNotification[] => getFromStorage(STORAGE_KEYS.NOTIFICATIONS),
  getUnreadNotificationCount: () => db.getNotifications().filter(n => !n.read).length,
  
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

  getCategories: () => getFromStorage(STORAGE_KEYS.CATEGORIES),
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
  addAccount: (acc: any) => {
     const chart = db.getChartOfAccounts();
     chart.push(acc);
     saveToStorage(STORAGE_KEYS.CHART_OF_ACCOUNTS, chart);
  },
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
  addBranch: (b: any) => { const bs = db.getBranches(); bs.push(b); saveToStorage(STORAGE_KEYS.BRANCHES, bs); },

  getCoupons: () => getFromStorage(STORAGE_KEYS.COUPONS),
  addCoupon: (c: any) => { const cs = db.getCoupons(); cs.push(c); saveToStorage(STORAGE_KEYS.COUPONS, cs); },

  getQuotes: () => getFromStorage(STORAGE_KEYS.QUOTES),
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
  saveLoyaltySettings: (s: any) => saveToStorage(STORAGE_KEYS.LOYALTY, s),

  getChatbotConfig: () => getFromStorage(STORAGE_KEYS.CHATBOT, '{}'),
  saveChatbotConfig: (c: any) => saveToStorage(STORAGE_KEYS.CHATBOT, c),

  getReviews: () => getFromStorage(STORAGE_KEYS.REVIEWS),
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
  addEOrder: (o: any) => { const os = db.getEOrders(); os.push(o); saveToStorage(STORAGE_KEYS.EORDERS, os); },
  updateEOrder: (order: any) => {
    const orders = db.getEOrders();
    const idx = orders.findIndex((o: any) => o.id === order.id);
    if(idx !== -1) { orders[idx] = order; saveToStorage(STORAGE_KEYS.EORDERS, orders); }
  },

  getPurchaseOrders: () => getFromStorage(STORAGE_KEYS.PURCHASE_ORDERS),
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
  addCustomerNote: (note: any) => { const notes = getFromStorage(STORAGE_KEYS.CUSTOMER_NOTES); notes.push(note); saveToStorage(STORAGE_KEYS.CUSTOMER_NOTES, notes); },

  getCampaigns: (): Campaign[] => getFromStorage(STORAGE_KEYS.CAMPAIGNS),
  addCampaign: (c: Campaign) => { const cs = db.getCampaigns(); cs.push(c); saveToStorage(STORAGE_KEYS.CAMPAIGNS, cs); },

  getChats: () => getFromStorage(STORAGE_KEYS.CHATS, '[]'),
  updateChat: (chat: any) => {
    const chats = db.getChats();
    const idx = chats.findIndex((c: any) => c.id === chat.id);
    if(idx !== -1) { chats[idx] = chat; saveToStorage(STORAGE_KEYS.CHATS, chats); }
    else { chats.push(chat); saveToStorage(STORAGE_KEYS.CHATS, chats); }
  },

  addTicket: (t: any) => { console.log('Support Ticket Added:', t); },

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
