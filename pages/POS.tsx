import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Product, CartItem, Sale, Customer } from '../types';
import { db } from '../services/mockDb';
import { Search, Plus, Minus, Trash2, Printer, PauseCircle, PlayCircle, X, ShoppingBag, WifiOff, CloudOff, CreditCard, Banknote, Users, Save, UserPlus, QrCode } from 'lucide-react';
import { jsPDF } from 'jspdf';

// --- Safe Base64 for Unicode (Arabic) ---
const toBase64 = (str: string) => {
  return window.btoa(unescape(encodeURIComponent(str)));
};

// Simplified QR Base64 Generator (Simulator)
const generateInvoiceQR = (sellerName: string, taxNumber: string, date: string, total: string, tax: string) => {
  // In a real ZATCA implementation, this requires TLV byte encoding converted to Base64.
  // For the simulator, we use a pipe-delimited string encoded safely for Arabic.
  const rawData = `Seller:${sellerName}|TRN:${taxNumber}|Date:${date}|Total:${total}|VAT:${tax}`;
  return toBase64(rawData); 
};

const CheckoutModal = ({ isOpen, onClose, total, tax, onConfirm }: any) => {
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'SPLIT'>('CASH');
  const [customerId, setCustomerId] = useState('');
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    if(isOpen) {
        setCustomers(db.getCustomers());
        setPaymentMethod('CASH');
        setCustomerId('');
        setIsNewCustomer(false);
        setNewCustomer({ name: '', phone: '', email: '' });
    }
  }, [isOpen]);

  const handleConfirm = () => {
    let finalCustomerId = customerId;
    
    if (isNewCustomer && newCustomer.name) {
       const customer: Customer = {
          id: Date.now().toString(),
          name: newCustomer.name,
          phone: newCustomer.phone,
          email: newCustomer.email,
          loyaltyPoints: 0,
          totalSpent: 0,
          lastVisit: Date.now(),
          status: 'ACTIVE'
       };
       db.addCustomer(customer);
       finalCustomerId = customer.id;
    }

    onConfirm(paymentMethod, finalCustomerId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-panel bg-white/90 backdrop-blur-2xl w-full max-w-lg rounded-3xl p-8 shadow-2xl relative animate-in fade-in zoom-in duration-300">
        <button onClick={onClose} className="absolute top-6 left-6 text-slate-400 hover:text-red-500 transition-colors"><X size={24}/></button>
        
        <h3 className="text-2xl font-black text-slate-800 mb-6 text-center">إتمام الطلب</h3>
        
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white text-center mb-8 shadow-lg shadow-blue-500/20">
            <p className="opacity-80 text-sm mb-1 font-medium">المبلغ الإجمالي شامل الضريبة</p>
            <h2 className="text-5xl font-black tracking-tight">{total.toFixed(2)} <span className="text-2xl opacity-70">ر.س</span></h2>
        </div>

        <div className="space-y-6">
            {/* Payment Method */}
            <div className="grid grid-cols-3 gap-4">
                {['CASH', 'CARD', 'SPLIT'].map((method) => (
                   <button 
                     key={method}
                     onClick={() => setPaymentMethod(method as any)}
                     className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all duration-300 ${paymentMethod === method ? 'border-blue-500 bg-blue-50/50 text-blue-600 shadow-inner' : 'border-transparent bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                   >
                      {method === 'CASH' && <Banknote size={28} />}
                      {method === 'CARD' && <CreditCard size={28} />}
                      {method === 'SPLIT' && <Users size={28} />}
                      <span className="font-bold text-xs">{method === 'CASH' ? 'نقدًا' : method === 'CARD' ? 'شبكة' : 'تقسيم'}</span>
                   </button>
                ))}
            </div>

            {/* Customer Toggle */}
            <div className="bg-white/60 p-1 rounded-xl flex border border-white/50 shadow-sm">
               <button 
                 onClick={() => setIsNewCustomer(false)}
                 className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${!isNewCustomer ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
               >
                 عميل مسجل
               </button>
               <button 
                 onClick={() => setIsNewCustomer(true)}
                 className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${isNewCustomer ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
               >
                 <UserPlus size={16} className="inline mr-1" /> عميل جديد
               </button>
            </div>

            {/* Customer Inputs */}
            {isNewCustomer ? (
               <div className="space-y-3 animate-in fade-in">
                  <Input placeholder="اسم العميل" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} />
                  <div className="grid grid-cols-2 gap-3">
                     <Input placeholder="رقم الجوال" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} />
                     <Input placeholder="البريد الإلكتروني" value={newCustomer.email} onChange={e => setNewCustomer({...newCustomer, email: e.target.value})} />
                  </div>
               </div>
            ) : (
               <select 
                  className="w-full p-4 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-bold"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
               >
                  <option value="">عميل نقدي (عام)</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
               </select>
            )}

            <Button variant="primary" size="lg" className="w-full text-lg shadow-xl shadow-blue-600/30 hover:scale-[1.02]" onClick={handleConfirm}>
                تأكيد ودفع
            </Button>
        </div>
      </div>
    </div>
  );
};

export const POS = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [heldOrders, setHeldOrders] = useState<{id: string, cart: CartItem[], date: Date}[]>([]);
  const [showHeldModal, setShowHeldModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [lastSaleId, setLastSaleId] = useState<string | null>(null);
  
  // Offline State
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProducts(db.getProducts());
    const saved = localStorage.getItem('titan_held_orders');
    if (saved) setHeldOrders(JSON.parse(saved));

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
       window.removeEventListener('online', handleOnline);
       window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('titan_held_orders', JSON.stringify(heldOrders));
  }, [heldOrders]);

  // Focus Search on load
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1, discount: 0 }];
    });
    setSearchTerm('');
    searchInputRef.current?.focus();
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(p => {
      if (p.id === id) {
        const newQty = Math.max(1, p.quantity + delta);
        return { ...p, quantity: newQty };
      }
      return p;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(p => p.id !== id));
  };

  const holdOrder = () => {
    if (cart.length === 0) return;
    const order = {
      id: Date.now().toString().slice(-4),
      cart,
      date: new Date()
    };
    setHeldOrders([...heldOrders, order]);
    setCart([]);
  };

  const restoreOrder = (index: number) => {
    const order = heldOrders[index];
    setCart(order.cart);
    setHeldOrders(prev => prev.filter((_, i) => i !== index));
    setShowHeldModal(false);
  };

  const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        const barcode = searchTerm.trim();
        if (!barcode) return;
        const product = products.find(p => p.barcode === barcode);
        if (product) {
            addToCart(product);
        } else {
            // Optional: Play error sound
        }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.includes(searchTerm) || p.barcode.includes(searchTerm)
  );

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  const generatePDF = (saleId: string) => {
    const saleDate = new Date();
    // E-Invoice QR Data
    const qrData = generateInvoiceQR('Titan Store', '300012345600003', saleDate.toISOString(), total.toFixed(2), tax.toFixed(2));

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 200]
    });

    // Header
    doc.setFontSize(14);
    doc.text("TITAN STORE", 40, 10, { align: 'center' });
    doc.setFontSize(8);
    doc.text("Tax Invoice / فاتورة ضريبية", 40, 15, { align: 'center' });
    doc.text(`VAT No: 300012345600003`, 40, 19, { align: 'center' });
    
    // Info
    doc.text(`Invoice #: ${saleId}`, 5, 25);
    doc.text(`Date: ${saleDate.toLocaleString()}`, 5, 29);
    
    doc.line(5, 32, 75, 32);
    
    // Items
    let y = 37;
    doc.setFontSize(9);
    cart.forEach(item => {
       const lineTotal = (item.price * item.quantity).toFixed(2);
       doc.text(`${item.name}`, 5, y);
       doc.text(`${item.quantity} x ${item.price}`, 5, y + 4);
       doc.text(lineTotal, 75, y + 4, { align: 'right' });
       y += 8;
    });

    doc.line(5, y, 75, y);
    y += 5;
    
    // Totals
    doc.text("Total Taxable (Excl VAT):", 5, y);
    doc.text(subtotal.toFixed(2), 75, y, { align: 'right' });
    y += 5;
    doc.text("Total VAT (15%):", 5, y);
    doc.text(tax.toFixed(2), 75, y, { align: 'right' });
    y += 6;
    doc.setFontSize(12);
    doc.setFont("helvetica", 'bold');
    doc.text("Grand Total:", 5, y);
    doc.text(total.toFixed(2), 75, y, { align: 'right' });
    
    // QR Code (Placeholder visual for PDF)
    y += 10;
    doc.rect(25, y, 30, 30); 
    doc.setFontSize(8);
    doc.text("E-Invoice QR", 40, y + 15, { align: 'center' });

    doc.save(`Invoice-${saleId}.pdf`);
  };

  const handlePaymentConfirm = (method: 'CASH' | 'CARD' | 'SPLIT', customerId: string) => {
    const saleId = Date.now().toString();
    const sale: Sale = {
      id: saleId,
      date: Date.now(),
      items: cart,
      subtotal,
      tax,
      discount: 0,
      total,
      paymentMethod: method,
      cashierId: 'current-user-id',
      customerId: customerId || undefined
    };
    
    db.addSale(sale);
    setLastSaleId(saleId);
    generatePDF(saleId);
    
    setCart([]);
    setShowCheckoutModal(false);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-120px)] overflow-hidden">
      <CheckoutModal 
        isOpen={showCheckoutModal} 
        onClose={() => setShowCheckoutModal(false)} 
        total={total}
        tax={tax}
        onConfirm={handlePaymentConfirm}
      />

      {/* Held Orders Modal */}
      {showHeldModal && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
           <Card className="w-full max-w-md bg-white/90 backdrop-blur-2xl">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-slate-800">الفواتير المعلقة</h3>
               <button onClick={() => setShowHeldModal(false)}><X size={20} /></button>
             </div>
             <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                {heldOrders.length === 0 && <p className="text-slate-500 text-center py-4">لا توجد فواتير معلقة</p>}
                {heldOrders.map((order, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 bg-white/50 rounded-2xl border border-white/50 shadow-sm hover:shadow-md transition-all">
                    <div>
                      <p className="font-bold text-slate-800">فاتورة #{order.id}</p>
                      <p className="text-xs text-slate-500">{new Date(order.date).toLocaleTimeString('ar-SA')}</p>
                      <p className="text-xs text-blue-600 font-bold mt-1">{order.cart.length} أصناف</p>
                    </div>
                    <Button variant="glass" size="sm" onClick={() => restoreOrder(idx)} icon={<PlayCircle size={16}/>}>استعادة</Button>
                  </div>
                ))}
             </div>
           </Card>
         </div>
      )}

      {/* Left: Products Grid */}
      <div className="flex-1 flex flex-col gap-4 h-full min-h-0">
        {/* Search Bar */}
        <div className="relative shrink-0 z-10 bg-white/40 backdrop-blur-xl p-2 rounded-3xl border border-white/50 shadow-glass">
          <Input 
            ref={searchInputRef}
            placeholder="scan barcode or search..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleBarcodeScan}
            className="pl-12 !py-4 text-lg bg-transparent border-none focus:ring-0 placeholder:text-slate-500 shadow-none"
            autoFocus
          />
          <Search className="absolute left-6 top-6 text-blue-500 opacity-70" />
          <div className="absolute right-4 top-4 flex gap-2">
             {lastSaleId && (
                <Button variant="glass" className="h-10 text-xs" onClick={() => generatePDF(lastSaleId)}>
                   <Printer size={16} className="mr-1"/> طباعة آخر فاتورة
                </Button>
             )}
          </div>
        </div>

        {/* Categories / Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 overflow-y-auto pr-2 pb-20 custom-scrollbar content-start">
          {filteredProducts.map(product => (
            <Card 
              key={product.id} 
              variant="glass"
              className="cursor-pointer group hover:-translate-y-1 hover:shadow-xl flex flex-col items-center text-center gap-2 p-3"
              onClick={() => addToCart(product)}
              noPadding
            >
               <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white relative mb-1">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 text-[10px] font-bold text-slate-600 shadow-sm border border-white/50">
                     {product.stock}
                  </div>
               </div>
               
               <div className="w-full p-2">
                 <h4 className="font-bold text-slate-700 text-sm line-clamp-1">{product.name}</h4>
                 <div className="flex justify-between items-center mt-2">
                    <span className="text-blue-600 font-black text-lg">{product.price}</span>
                    <div className="w-8 h-8 rounded-full bg-slate-100/50 text-slate-400 group-hover:bg-blue-500 group-hover:text-white flex items-center justify-center transition-colors">
                      <Plus size={16} />
                    </div>
                 </div>
               </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Right: Cart Sidebar (Glassmorphism) */}
      <div className="w-full lg:w-[400px] flex flex-col h-full shrink-0 relative">
        <div className="absolute inset-0 bg-white/60 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-glass z-0"></div>
        
        <div className="relative z-10 flex flex-col h-full">
            {/* Header */}
            <div className="p-6 pb-2">
               <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                     <div className="bg-blue-100 text-blue-600 p-2.5 rounded-xl shadow-inner"><ShoppingBag size={24}/></div>
                     <h2 className="text-xl font-black text-slate-800">السلة الحالية</h2>
                  </div>
                  {heldOrders.length > 0 && (
                     <button onClick={() => setShowHeldModal(true)} className="bg-amber-100 text-amber-700 px-3 py-1 rounded-lg text-xs font-bold animate-pulse shadow-sm">
                        {heldOrders.length} قائمة الانتظار
                     </button>
                  )}
               </div>
               
               {!isOnline && (
                  <div className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 mb-2 border border-red-100">
                     <WifiOff size={14} /> وضع عدم الاتصال (Offline)
                  </div>
               )}
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-4 space-y-3 custom-scrollbar">
               {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                     <ShoppingBag size={64} className="mb-4 text-slate-300" strokeWidth={1.5} />
                     <p>امسح باركود أو اختر منتج</p>
                  </div>
               ) : (
                  cart.map(item => (
                     <div key={item.id} className="bg-white/60 p-3 rounded-2xl shadow-sm border border-white/60 flex items-center gap-3 group hover:bg-white/80 transition-colors">
                        <img src={item.image} className="w-12 h-12 rounded-xl bg-white object-cover shadow-sm" />
                        <div className="flex-1 min-w-0">
                           <h4 className="font-bold text-sm text-slate-800 truncate">{item.name}</h4>
                           <p className="text-blue-600 text-xs font-bold">{(item.price * item.quantity).toFixed(2)} ر.س</p>
                        </div>
                        <div className="flex items-center bg-white/50 rounded-lg p-1 border border-white/50">
                           <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-white rounded-md transition-colors"><Minus size={14}/></button>
                           <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                           <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-white rounded-md transition-colors"><Plus size={14}/></button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 p-2"><Trash2 size={16}/></button>
                     </div>
                  ))
               )}
            </div>

            {/* Footer Summary */}
            <div className="p-6 bg-white/40 border-t border-white/40 rounded-b-3xl backdrop-blur-md">
               <div className="space-y-2 mb-6 text-sm">
                  <div className="flex justify-between text-slate-600">
                     <span>المجموع</span>
                     <span className="font-bold text-slate-800">{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                     <span>الضريبة (15%)</span>
                     <span className="font-bold text-slate-800">{tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-end pt-3 border-t border-slate-200/50">
                     <span className="font-bold text-slate-800 text-lg">الإجمالي</span>
                     <span className="font-black text-3xl text-blue-600 leading-none">{total.toFixed(2)} <span className="text-sm text-slate-400 font-medium">ر.س</span></span>
                  </div>
               </div>

               <div className="grid grid-cols-4 gap-3">
                  <button onClick={holdOrder} disabled={cart.length === 0} className="col-span-1 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center hover:bg-amber-200 transition-colors disabled:opacity-50 shadow-sm border border-amber-200">
                     <PauseCircle size={24} />
                  </button>
                  <button 
                     onClick={() => setShowCheckoutModal(true)} 
                     disabled={cart.length === 0}
                     className="col-span-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl py-4 font-bold text-lg shadow-lg shadow-blue-500/30 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2 border border-white/20"
                  >
                     <CreditCard size={20} /> دفع (F9)
                  </button>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};