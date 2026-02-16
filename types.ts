
// Domain Entities

export enum UserRole {
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER',
  MANAGER = 'MANAGER',
  HR = 'HR',
  ACCOUNTANT = 'ACCOUNTANT'
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  storeId: string;
  password?: string; // Added for local auth simulation
}

export interface Tenant {
  id: string; // usually same as store slug
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  logo?: string;
  createdAt: number;
  subscriptionStatus: 'TRIAL' | 'ACTIVE' | 'EXPIRED';
  trialEndsAt: number;
  currency: string;
  taxRate: number;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  category: string;
  subCategory?: string; // New: Sub-category
  unit: string; // Changed from Union to string to support dynamic units
  expiryDate?: number; // New: Expiry timestamp
  image?: string;
  images?: string[]; // New: Array of images for gallery
  description?: string;
  minStockAlert: number;
}

export interface CartItem extends Product {
  quantity: number;
  discount: number; // Percentage
}

export interface Sale {
  id: string;
  date: number;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'CASH' | 'CARD' | 'SPLIT';
  cashierId: string;
  customerId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints: number;
  totalSpent: number;
  lastVisit: number;
  status: 'ACTIVE' | 'INACTIVE';
}

// HR Types
export interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  salary: number;
  joinDate: number;
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
}

// Finance Types
export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  category: string; // Rent, Salaries, Sales, etc.
  amount: number;
  date: number;
  description: string;
  reference?: string;
}

// KPI Types
export interface DashboardStats {
  dailySales: number;
  monthlySales: number;
  lowStockCount: number;
  totalOrders: number;
  activeEmployees: number;
  netProfit: number;
}

// Marketing AI
export interface Campaign {
  id: string;
  title: string;
  platform: 'WHATSAPP' | 'FACEBOOK' | 'INSTAGRAM';
  content: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
  generatedImage?: string;
}

export interface InternalMessage {
  id: string;
  from: string;
  content: string;
  date: number;
  isUrgent: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  date: number;
  read: boolean;
  link?: string;
}
