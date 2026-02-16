
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let db;

// تهيئة قاعدة البيانات
function initDatabase() {
  try {
    const Database = require('better-sqlite3');
    
    // تحديد مسار قاعدة البيانات بناءً على بيئة التشغيل
    // في الإنتاج: نستخدم مجلد بيانات المستخدم لضمان صلاحيات الكتابة
    const userDataPath = app.getPath('userData');
    const dbPath = !app.isPackaged 
      ? path.join(__dirname, 'database.db') 
      : path.join(userDataPath, 'titan_erp_v1.db');

    console.log('Database Path:', dbPath);
    
    db = new Database(dbPath);
    
    // تفعيل مفاتيح الربط الأجنبية وتسريع الكتابة
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    
    // إنشاء الجداول إذا لم تكن موجودة
    db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY, name TEXT, barcode TEXT, price REAL, cost REAL, stock INTEGER, 
        category TEXT, subCategory TEXT, unit TEXT, expiryDate INTEGER, image TEXT, images TEXT, 
        description TEXT, minStockAlert INTEGER
      );
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY, date INTEGER, items TEXT, subtotal REAL, tax REAL, discount REAL, total REAL, 
        paymentMethod TEXT, cashierId TEXT, customerId TEXT
      );
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY, name TEXT, phone TEXT, email TEXT, loyaltyPoints INTEGER, totalSpent REAL, 
        lastVisit INTEGER, status TEXT
      );
      CREATE TABLE IF NOT EXISTS employees (
        id TEXT PRIMARY KEY, name TEXT, role TEXT, phone TEXT, salary REAL, joinDate INTEGER, status TEXT
      );
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY, text TEXT, completed INTEGER, priority TEXT, dueTime TEXT
      );
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
    `);

    console.log('Local SQLite Database initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize local database:', error);
  }
}

initDatabase();

// --- معالجات IPC (Inter-Process Communication) ---

ipcMain.handle('db-get-all', () => {
  if (!db) return {};
  try {
    return {
      products: db.prepare('SELECT * FROM products').all(),
      sales: db.prepare('SELECT * FROM sales').all(),
      customers: db.prepare('SELECT * FROM customers').all(),
      employees: db.prepare('SELECT * FROM employees').all(),
      tasks: db.prepare('SELECT * FROM tasks').all(),
      settings: db.prepare('SELECT * FROM settings').all()
    };
  } catch(e) { console.error('DB GET ALL FAILED:', e); return {}; }
});

ipcMain.handle('db-save-product', (event, p) => {
  if (!db) return;
  const stmt = db.prepare(`INSERT OR REPLACE INTO products 
    (id, name, barcode, price, cost, stock, category, subCategory, unit, expiryDate, image, images, description, minStockAlert) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  return stmt.run(
    p.id, p.name, p.barcode, p.price, p.cost, p.stock, p.category, p.subCategory, p.unit, 
    p.expiryDate, p.image, JSON.stringify(p.images || []), p.description, p.minStockAlert
  );
});

ipcMain.handle('db-save-sale', (event, s) => {
  if (!db) return;
  const stmt = db.prepare(`INSERT INTO sales 
    (id, date, items, subtotal, tax, discount, total, paymentMethod, cashierId, customerId) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  return stmt.run(
    s.id, s.date, JSON.stringify(s.items), s.subtotal, s.tax, s.discount, s.total, 
    s.paymentMethod, s.cashierId, s.customerId || null
  );
});

ipcMain.handle('db-update-stock', (event, { id, quantity, type }) => {
  if (!db) return;
  const product = db.prepare('SELECT stock FROM products WHERE id = ?').get(id);
  if (!product) return;
  const newStock = type === 'ADD' ? product.stock + quantity : Math.max(0, product.stock - quantity);
  return db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(newStock, id);
});

ipcMain.handle('db-save-customer', (event, c) => {
  if (!db) return;
  const stmt = db.prepare(`INSERT OR REPLACE INTO customers 
    (id, name, phone, email, loyaltyPoints, totalSpent, lastVisit, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  return stmt.run(
    c.id, c.name, c.phone, c.email || '', c.loyaltyPoints || 0, c.totalSpent || 0, 
    c.lastVisit || Date.now(), c.status || 'ACTIVE'
  );
});

ipcMain.handle('db-save-task', (event, t) => {
  if (!db) return;
  const stmt = db.prepare('INSERT OR REPLACE INTO tasks (id, text, completed, priority, dueTime) VALUES (?, ?, ?, ?, ?)');
  return stmt.run(t.id, t.text, t.completed ? 1 : 0, t.priority, t.dueTime);
});

// --- إعداد النافذة الرئيسية ---

function createWindow() {
  const win = new BrowserWindow({
    width: 1366,
    height: 900,
    minWidth: 1100,
    minHeight: 750,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // مطلوب للتواصل المباشر مع mockDb.ts
    },
    icon: path.join(__dirname, 'assets/icon.png'),
    title: 'TITAN ERP',
    backgroundColor: '#f8fafc',
    show: false // إخفاء النافذة حتى يكتمل التحميل
  });

  // تكبير النافذة عند الفتح
  win.maximize();
  win.show();

  if (!app.isPackaged) {
    win.loadURL('http://localhost:5173');
    // win.webContents.openDevTools(); // يمكن تفعيلها للتطوير
  } else {
    win.loadFile(path.join(__dirname, 'dist/index.html'));
  }
  
  win.removeMenu();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
