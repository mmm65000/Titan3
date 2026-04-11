import React, { useState, useEffect } from 'react';
import { Card, Button, Input, ConfirmModal } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Product } from '../types';
import { ClipboardCheck, Search, Save, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

interface StockItem extends Product {
  countedStock: number;
}

export const Stocktake = () => {
  const { showToast } = useUI();
  const [items, setItems] = useState<StockItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'MISMATCH'>('ALL');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    // Initialize stocktake with current system stock
    const products = db.getProducts();
    setItems(products.map(p => ({ ...p, countedStock: p.stock })));
  }, []);

  const handleCountChange = (id: string, val: string) => {
    const num = parseInt(val) || 0;
    setItems(prev => prev.map(item => item.id === id ? { ...item, countedStock: num } : item));
  };

  const getVariance = (item: StockItem) => item.countedStock - item.stock;

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.includes(searchTerm) || item.barcode.includes(searchTerm);
    if (filter === 'MISMATCH') {
      return matchesSearch && getVariance(item) !== 0;
    }
    return matchesSearch;
  });

  const commitAdjustments = () => {
    const changed = items.filter(i => getVariance(i) !== 0);
    if (changed.length === 0) return;
    setIsConfirmOpen(true);
  };

  const executeAdjustments = () => {
    const changed = items.filter(i => getVariance(i) !== 0);
    // Create payload for DB
    const adjustments = changed.map(item => ({ id: item.id, newStock: item.countedStock }));
    db.adjustStock(adjustments);
    
    showToast('تم تحديث المخزون بنجاح وتسجيل الفروقات.', 'success');
    // Refresh local state to match "new" system stock
    setItems(prev => prev.map(p => ({ ...p, stock: p.countedStock })));
    setIsConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="تأكيد التسوية"
        message={`هل أنت متأكد من تسوية المخزون لـ ${items.filter(i => getVariance(i) !== 0).length} منتجات؟`}
        onConfirm={executeAdjustments}
        onCancel={() => setIsConfirmOpen(false)}
      />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الجرد والتسويات</h1>
          <p className="text-slate-500">مطابقة المخزون الفعلي مع النظام</p>
        </div>
        <div className="flex gap-3">
           <Button variant="glass" icon={<RefreshCw size={18}/>} onClick={() => window.location.reload()}>إعادة تعيين</Button>
           <Button variant="primary" icon={<Save size={18}/>} onClick={commitAdjustments}>اعتماد التسويات</Button>
        </div>
      </div>

      <Card className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
           <Input 
             placeholder="بحث عن منتج..." 
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
             className="pl-10"
           />
           <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
           <button 
             onClick={() => setFilter('ALL')}
             className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === 'ALL' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
           >
             الكل
           </button>
           <button 
             onClick={() => setFilter('MISMATCH')}
             className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === 'MISMATCH' ? 'bg-white shadow text-red-600' : 'text-slate-500'}`}
           >
             الفروقات فقط
           </button>
        </div>
      </Card>

      <Card className="overflow-hidden" noPadding>
        <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-right">
            <thead className="bg-slate-50 text-slate-500 text-sm sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-4">المنتج</th>
                <th className="p-4">الباركود</th>
                <th className="p-4">الرصيد في النظام</th>
                <th className="p-4 w-32">العد الفعلي</th>
                <th className="p-4">الفرق (Variance)</th>
                <th className="p-4">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => {
                const variance = getVariance(item);
                return (
                  <tr key={item.id} className={`transition-colors ${variance !== 0 ? 'bg-amber-50/30' : 'hover:bg-slate-50/50'}`}>
                    <td className="p-4 font-bold text-slate-700">{item.name}</td>
                    <td className="p-4 font-mono text-slate-500">{item.barcode}</td>
                    <td className="p-4 font-bold text-blue-600">{item.stock}</td>
                    <td className="p-4">
                      <input 
                        type="number" 
                        value={item.countedStock}
                        onChange={(e) => handleCountChange(item.id, e.target.value)}
                        className="w-full p-2 text-center font-bold rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                      />
                    </td>
                    <td className="p-4">
                      <span className={`font-black ${variance === 0 ? 'text-slate-300' : (variance > 0 ? 'text-green-500' : 'text-red-500')}`}>
                        {variance > 0 ? '+' : ''}{variance}
                      </span>
                    </td>
                    <td className="p-4">
                      {variance === 0 ? (
                        <span className="flex items-center gap-1 text-green-600 text-xs font-bold bg-green-100 px-2 py-1 rounded-full w-fit">
                          <CheckCircle size={12}/> مطابق
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-600 text-xs font-bold bg-amber-100 px-2 py-1 rounded-full w-fit">
                          <AlertTriangle size={12}/> يحتاج تسوية
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};