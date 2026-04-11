
import React, { useState, useEffect } from 'react';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useParams } from 'react-router-dom';
import { Product } from '../types';
import { ShoppingCart, Search, Filter, ShoppingBag, ArrowRight, Star, Heart } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { motion, AnimatePresence } from 'framer-motion';

export const StoreFront = () => {
  const { showToast } = useUI();
  const { storeId } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Cart
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    // Fetch fresh data on mount to ensure sync
    const liveProducts = db.getProducts();
    setProducts(liveProducts);
    setCategories([{ id: 'ALL', name: 'الكل' }, ...db.getCategories()]);
  }, []);

  const addToCart = (product: Product) => {
    setCartItems(prev => {
        const existing = prev.find(item => item.id === product.id);
        const currentQtyInCart = existing ? existing.quantity : 0;
        
        if (currentQtyInCart + 1 > product.stock) {
            showToast('عذراً، الكمية المطلوبة غير متوفرة في المخزون.', 'warning');
            return prev;
        }

        if (existing) {
            return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
        }
        return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
      setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    const order = {
        id: `ORD-${Date.now().toString().slice(-6)}`,
        customer: 'زائر المتجر',
        phone: '05xxxxxxxx', // Should be an input in a real checkout form
        location: 'عنوان العميل',
        date: Date.now(),
        total: cartItems.reduce((acc, p) => acc + (p.price * p.quantity), 0),
        status: 'PENDING',
        items: cartItems
    };
    db.addEOrder(order);
    showToast('تم إرسال الطلب بنجاح! سيتم مراجعته وشحنه قريباً.', 'success');
    setCartItems([]);
    setIsCartOpen(false);
  };

  const filteredProducts = products.filter(p => {
      const matchCat = activeCategory === 'ALL' || p.category === activeCategory;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
  });

  const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-[#f8fafc] font-cairo" dir="rtl">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/50 shadow-sm">
        <div className="container mx-auto px-4 h-20 flex justify-between items-center">
          <div className="flex items-center gap-2">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">T</div>
             <div>
                <h1 className="font-bold text-slate-800 text-lg leading-tight">TITAN <span className="text-blue-600">STORE</span></h1>
                <p className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">{storeId}</p>
             </div>
          </div>

          <div className="hidden md:flex relative w-96">
             <input 
               className="w-full bg-slate-100/50 border border-slate-200 rounded-full py-2.5 px-5 pl-10 outline-none focus:ring-2 focus:ring-blue-100 transition-all text-sm"
               placeholder="ابحث عن منتج..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
             />
             <Search size={18} className="absolute left-4 top-3 text-slate-400" />
          </div>

          <button 
            className="relative p-3 bg-white rounded-full shadow-sm hover:shadow-md transition-all text-slate-700 hover:text-blue-600 border border-slate-100"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingBag size={22} />
            {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm animate-in zoom-in">
                    {cartItems.length}
                </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div className="pt-20">
         <div className="relative h-[400px] bg-slate-900 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-slate-900 opacity-90 z-10"></div>
            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8" className="absolute inset-0 w-full h-full object-cover" alt="Hero" />
            <div className="relative z-20 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center text-white">
               <motion.h2 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                 className="text-5xl font-black mb-4 tracking-tight"
               >
                 أفضل المنتجات، <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">أفضل الأسعار</span>
               </motion.h2>
               <motion.p 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                 className="text-slate-300 text-lg max-w-2xl mb-8 leading-relaxed"
               >
                 تسوق الآن واحصل على تجربة شراء مميزة مع شحن سريع لجميع مناطق المملكة.
               </motion.p>
               <motion.button 
                 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.4 }}
                 className="px-8 py-4 bg-white text-slate-900 rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-2xl shadow-white/20"
                 onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}
               >
                 تسوق الآن
               </motion.button>
            </div>
         </div>
      </div>

      {/* Filters */}
      <div className="sticky top-20 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 py-4 shadow-sm">
         <div className="container mx-auto px-4 overflow-x-auto custom-scrollbar">
            <div className="flex gap-3 min-w-max">
               {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.name === 'الكل' ? 'ALL' : cat.name)}
                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                        (activeCategory === 'ALL' && cat.name === 'الكل') || activeCategory === cat.name
                        ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.name}
                  </button>
               ))}
            </div>
         </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 py-12 min-h-screen">
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map(p => (
               <motion.div 
                 key={p.id}
                 layout
                 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                 className="group bg-white rounded-3xl p-4 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-slate-100 relative"
               >
                  <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-slate-50">
                     <img src={p.image || 'https://via.placeholder.com/200'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 mix-blend-multiply" alt={p.name} />
                     <button className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full text-slate-400 hover:text-red-500 hover:bg-white transition-colors shadow-sm">
                        <Heart size={18} />
                     </button>
                     {p.stock <= 0 && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                           <span className="text-white font-bold border-2 border-white px-4 py-1 rounded-full text-sm">نفذت الكمية</span>
                        </div>
                     )}
                  </div>
                  
                  <div className="px-2">
                     <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{p.category}</span>
                        <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                           <Star size={12} fill="currentColor" /> 4.8
                        </div>
                     </div>
                     <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-1">{p.name}</h3>
                     <div className="flex justify-between items-end">
                        <div>
                           <p className="text-slate-400 text-xs line-through mb-0.5 font-medium">{Math.round(p.price * 1.2)} ر.س</p>
                           <p className="text-2xl font-black text-slate-900">{p.price} <span className="text-sm font-normal text-slate-500">ر.س</span></p>
                        </div>
                        <button 
                           onClick={() => addToCart(p)}
                           disabled={p.stock <= 0}
                           className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-900/30 hover:scale-110 active:scale-95 transition-all disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
                        >
                           <ShoppingCart size={18} />
                        </button>
                     </div>
                  </div>
               </motion.div>
            ))}
         </div>
      </div>

      {/* Cart Sidebar */}
      <AnimatePresence>
         {isCartOpen && (
            <>
               <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
                 onClick={() => setIsCartOpen(false)}
               />
               <motion.div 
                 initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                 transition={{ type: "spring", damping: 25, stiffness: 200 }}
                 className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col"
               >
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                     <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                        <ShoppingBag className="text-blue-600"/> سلة المشتريات
                     </h2>
                     <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><ArrowRight/></button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                     {cartItems.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                           <ShoppingBag size={64} className="mb-4 opacity-20"/>
                           <p className="font-bold">السلة فارغة</p>
                           <button onClick={() => setIsCartOpen(false)} className="mt-4 text-blue-600 text-sm font-bold hover:underline">ابدأ التسوق</button>
                        </div>
                     ) : (
                        cartItems.map((item, idx) => (
                           <div key={idx} className="flex gap-4">
                              <div className="w-20 h-20 bg-slate-50 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                                 <img src={item.image} className="w-full h-full object-cover mix-blend-multiply" alt="" />
                              </div>
                              <div className="flex-1">
                                 <h4 className="font-bold text-slate-800 text-sm mb-1">{item.name}</h4>
                                 <p className="text-blue-600 font-bold mb-2">{item.price} ر.س</p>
                                 <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">الكمية: {item.quantity}</span>
                                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 text-xs hover:text-red-600">حذف</button>
                                 </div>
                              </div>
                           </div>
                        ))
                     )}
                  </div>

                  {cartItems.length > 0 && (
                     <div className="p-6 bg-slate-50 border-t border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                           <span className="text-slate-500 font-bold">الإجمالي</span>
                           <span className="text-2xl font-black text-slate-900">{cartTotal.toFixed(2)} ر.س</span>
                        </div>
                        <button 
                           onClick={handleCheckout}
                           className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-blue-600 transition-colors shadow-xl shadow-slate-900/20"
                        >
                           إتمام الطلب
                        </button>
                     </div>
                  )}
               </motion.div>
            </>
         )}
      </AnimatePresence>

    </div>
  );
};
