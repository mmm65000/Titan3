import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { Sale } from '../types';
import { Search, FileText, ArrowUpRight, Calendar, Eye, Printer, X } from 'lucide-react';
import { jsPDF } from 'jspdf';

const SaleDetailsModal = ({ sale, isOpen, onClose }: { sale: Sale | null, isOpen: boolean, onClose: () => void }) => {
  if (!isOpen || !sale) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <Card className="w-full max-w-lg shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 left-4 text-slate-400 hover:text-red-500">
           <X size={20} />
        </button>
        
        <div className="text-center mb-6 border-b border-slate-100 pb-4">
           <h3 className="text-xl font-bold text-slate-800">فاتورة رقم #{sale.id}</h3>
           <p className="text-sm text-slate-500">{new Date(sale.date).toLocaleString('ar-SA')}</p>
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar mb-6">
           {sale.items.map((item, idx) => (
             <div key={idx} className="flex justify-between items-center p-2 border-b border-slate-50 last:border-0">
                <div>
                   <span className="font-bold text-slate-700 block">{item.name}</span>
                   <span className="text-xs text-slate-400">{item.quantity} x {item.price}</span>
                </div>
                <span className="font-bold text-slate-800">{(item.quantity * item.price).toFixed(2)}</span>
             </div>
           ))}
        </div>

        <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-sm">
           <div className="flex justify-between">
              <span className="text-slate-500">المجموع الفرعي</span>
              <span className="font-bold">{sale.subtotal.toFixed(2)}</span>
           </div>
           <div className="flex justify-between">
              <span className="text-slate-500">الضريبة (15%)</span>
              <span className="font-bold">{sale.tax.toFixed(2)}</span>
           </div>
           <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
              <span className="font-bold text-lg text-slate-800">الإجمالي</span>
              <span className="font-black text-lg text-blue-600">{sale.total.toFixed(2)} ر.س</span>
           </div>
        </div>
      </Card>
    </div>
  );
};

export const SalesHistory = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  useEffect(() => {
    setSales(db.getSales().reverse());
  }, []);

  const handlePrint = (sale: Sale) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 200]
    });

    doc.setFontSize(14);
    doc.text("TITAN STORE", 40, 10, { align: 'center' });
    doc.setFontSize(10);
    doc.text("Receipt #" + sale.id, 40, 18, { align: 'center' });
    doc.text(new Date(sale.date).toLocaleString(), 40, 24, { align: 'center' });
    
    doc.line(5, 28, 75, 28);
    
    let y = 35;
    sale.items.forEach(item => {
       doc.text(`${item.name} x${item.quantity}`, 5, y);
       doc.text(`${(item.price * item.quantity).toFixed(2)}`, 75, y, { align: 'right' });
       y += 6;
    });

    doc.line(5, y, 75, y);
    y += 6;
    doc.text(`Total: ${sale.total.toFixed(2)}`, 75, y, { align: 'right' });
    doc.save(`receipt-${sale.id}.pdf`);
  };

  const filteredSales = sales.filter(s => {
    const matchId = s.id.includes(searchTerm);
    let matchDate = true;
    if (dateFilter) {
        // Safe date parsing
        try {
            const saleDate = new Date(s.date).toISOString().slice(0, 10);
            matchDate = saleDate === dateFilter;
        } catch (e) {
            matchDate = false;
        }
    }
    return matchId && matchDate;
  });

  return (
    <div className="space-y-6">
      <SaleDetailsModal 
        isOpen={!!selectedSale} 
        sale={selectedSale} 
        onClose={() => setSelectedSale(null)} 
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">سجل المبيعات</h1>
          <p className="text-slate-500">ارشيف فواتير المبيعات والعمليات السابقة</p>
        </div>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
          <div className="relative flex-1 w-full">
            <Input 
              placeholder="بحث برقم الفاتورة..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
             <span className="text-slate-500 text-sm whitespace-nowrap">تصفية بالتاريخ:</span>
             <Input 
               type="date" 
               value={dateFilter}
               onChange={(e) => setDateFilter(e.target.value)}
               className="w-full"
             />
             {dateFilter && (
               <button onClick={() => setDateFilter('')} className="text-red-500 text-xs font-bold hover:underline">مسح</button>
             )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="p-4 rounded-r-xl">رقم الفاتورة</th>
                <th className="p-4">التاريخ</th>
                <th className="p-4">طريقة الدفع</th>
                <th className="p-4">عدد الأصناف</th>
                <th className="p-4">المبلغ</th>
                <th className="p-4 rounded-l-xl">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.length === 0 && (
                 <tr><td colSpan={6} className="text-center p-8 text-slate-400">لا توجد فواتير مطابقة</td></tr>
              )}
              {filteredSales.map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-4 font-mono font-bold text-blue-600">#{sale.id}</td>
                  <td className="p-4 text-slate-600">{new Date(sale.date).toLocaleDateString('ar-SA')}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${sale.paymentMethod === 'CASH' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                      {sale.paymentMethod === 'CASH' ? 'نقدًا' : 'بطاقة'}
                    </span>
                  </td>
                  <td className="p-4">{sale.items.length}</td>
                  <td className="p-4 font-black">{sale.total.toFixed(2)} ر.س</td>
                  <td className="p-4 flex gap-2">
                    <Button variant="glass" className="p-2 h-auto" icon={<Eye size={16} />} onClick={() => setSelectedSale(sale)} />
                    <Button variant="glass" className="p-2 h-auto" icon={<Printer size={16} />} onClick={() => handlePrint(sale)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};