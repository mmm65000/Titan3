import React, { useState } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Search, RotateCcw, AlertTriangle, FileText, Check } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

export const Returns = () => {
  const { showToast } = useUI();
  const [searchId, setSearchId] = useState('');
  const [sale, setSale] = useState<any>(null);

  const handleSearch = () => {
    // Search in real DB first, then fall back to mock
    const sales = db.getSales();
    const found = sales.find(s => s.id === searchId);
    
    if (found) {
       setSale({
         ...found,
         date: new Date(found.date).toLocaleDateString(),
         customer: 'عميل نقدي', // Simplified
         items: found.items.map(i => ({ ...i, qty: i.quantity, returned: 0 }))
       });
    } else if (searchId === '1001') {
      setSale({
        id: '1001',
        date: '2024-03-20',
        customer: 'عميل نقدي',
        items: [
           { id: '1', name: 'ايفون 15 برو', price: 4500, qty: 1, returned: 0 },
           { id: '2', name: 'كفر حماية شفاف', price: 100, qty: 2, returned: 0 }
        ],
        total: 4700
      });
    } else {
      showToast('لم يتم العثور على الفاتورة. جرب رقم 1001 أو فاتورة حديثة', 'error');
    }
  };

  const confirmReturn = () => {
     if(!sale) return;
     // For this logic, assume returning everything for simplicity of UI
     db.processReturn(sale.id, sale.items);
     showToast('تم تأكيد الاسترجاع وتحديث المخزون', 'success');
     setSale(null);
     setSearchId('');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">إدارة المرتجعات</h1>
          <p className="text-slate-500">معالجة استرجاع المنتجات واسترداد المبالغ للعملاء</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
           {/* Search Section */}
           <Card className="flex gap-4">
             <div className="flex-1 relative">
                <Input 
                  placeholder="أدخل رقم الفاتورة للبحث..." 
                  value={searchId}
                  onChange={e => setSearchId(e.target.value)}
                  className="pl-10 h-12"
                />
                <Search className="absolute left-4 top-3.5 text-slate-400" />
             </div>
             <Button variant="primary" onClick={handleSearch} className="px-8">بحث</Button>
           </Card>

           {/* Result Section */}
           {sale && (
             <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">فاتورة رقم #{sale.id}</h3>
                    <p className="text-slate-500 text-sm">بتاريخ {sale.date} • {sale.customer}</p>
                  </div>
                  <div className="text-left">
                     <p className="text-sm text-slate-500">الإجمالي الأصلي</p>
                     <p className="text-xl font-black text-slate-800">{sale.total} ر.س</p>
                  </div>
               </div>

               <table className="w-full text-right mb-6">
                 <thead className="bg-slate-50 text-slate-500 text-sm">
                   <tr>
                     <th className="p-3">المنتج</th>
                     <th className="p-3">سعر الوحدة</th>
                     <th className="p-3">الكمية المباعة</th>
                     <th className="p-3">الكمية المراد إرجاعها</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {sale.items.map((item: any) => (
                     <tr key={item.id}>
                       <td className="p-3 font-bold text-slate-700">{item.name}</td>
                       <td className="p-3">{item.price}</td>
                       <td className="p-3">{item.qty}</td>
                       <td className="p-3">
                         <div className="flex items-center gap-2">
                            <input 
                              type="number" 
                              min="0" 
                              max={item.qty} 
                              className="w-20 p-2 border border-slate-200 rounded-lg text-center outline-none focus:border-blue-500" 
                              defaultValue={item.qty} 
                            />
                            <span className="text-xs text-slate-400">من أصل {item.qty}</span>
                         </div>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>

               <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
                  <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-amber-800 text-sm">تنبيه هام</h4>
                    <p className="text-amber-700 text-xs mt-1">
                      سيتم إعادة الكميات المسترجعة إلى المخزون تلقائياً، وسيتم إنشاء قيد "مردودات مبيعات" في النظام المالي.
                    </p>
                  </div>
               </div>

               <div className="flex justify-end gap-3">
                 <Button variant="glass" onClick={() => setSale(null)}>إلغاء</Button>
                 <Button variant="danger" icon={<RotateCcw size={18}/>} onClick={confirmReturn}>تأكيد الاسترجاع</Button>
               </div>
             </Card>
           )}
           
           {!sale && (
             <div className="text-center py-20 opacity-50">
               <FileText size={64} className="mx-auto mb-4 text-slate-300"/>
               <p className="font-bold text-slate-400">ابحث عن فاتورة للبدء في عملية الاسترجاع</p>
             </div>
           )}
        </div>

        <div className="space-y-6">
           <Card>
             <h3 className="font-bold text-slate-800 mb-4">سياسة الاسترجاع</h3>
             <ul className="space-y-3">
               <li className="flex gap-2 text-sm text-slate-600">
                 <Check size={16} className="text-green-500 shrink-0"/>
                 <span>الاسترجاع خلال 7 أيام من تاريخ الشراء.</span>
               </li>
               <li className="flex gap-2 text-sm text-slate-600">
                 <Check size={16} className="text-green-500 shrink-0"/>
                 <span>وجود أصل الفاتورة شرط أساسي.</span>
               </li>
               <li className="flex gap-2 text-sm text-slate-600">
                 <Check size={16} className="text-green-500 shrink-0"/>
                 <span>المنتج بحالته الأصلية ولم يتم فتح الغلاف.</span>
               </li>
             </ul>
           </Card>
        </div>
      </div>
    </div>
  );
};