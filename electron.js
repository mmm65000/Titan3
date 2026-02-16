const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

// Database setup
let db;
try {
  const Database = require('better-sqlite3');
  const dbPath = isDev ? 'database.db' : path.join(app.getPath('userData'), 'database.db');
  db = new Database(dbPath, { verbose: console.log });
  
  // Initialize Tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      barcode TEXT,
      price REAL,
      stock INTEGER
    );
    CREATE TABLE IF NOT EXISTS sales (
      id TEXT PRIMARY KEY,
      date INTEGER,
      total REAL,
      items TEXT
    );
  `);
  console.log('SQLite Database initialized at:', dbPath);
} catch (error) {
  console.log('SQLite failed to initialize (likely in browser mode or missing dependency):', error.message);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // For simple demo purposes; use preload in prod
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#f0f4f8',
      symbolColor: '#1e293b',
      height: 40
    }
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, 'dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});