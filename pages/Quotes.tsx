import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Plus, CheckCircle, FileText, Printer, Mail, Clock, XCircle, ArrowRight, X, Save } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

const QuoteModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (q: any) => void }) => {
  const [formData, setFormData] = useState({ customer: '', itemsCount: 1, total: 0 });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">إنشاء عرض سعر جديد</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <div className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">اسم العميل / الشركة</label>
             <Input required value={formData.customer} onChange={e => setFormData({...formData, customer: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">عدد الأصناف</label>
             <Input type="number" value={formData.itemsCount} onChange={e => setFormData({...formData, itemsCount: Number(e.target.value)})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">القيمة التقديرية</label>
             <Input type="number" value={formData.total} onChange={e => setFormData({...formData, total: Number(e.target.value)})} />
           </div>
           
           <Button type="submit" variant="primary" className="w-full mt-2" icon={<Save size={18}/>} onClick={() => onSave(formData)}>
             إنشاء العرض
           </Button>
        </div>
      </div>
    </div>
  );
};

export const Quotes = () => {
  const { showToast } = useUI();
  const [quotes, setQuotes] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Load from DB + Mocks
    const dbQuotes = db.getQuotes();
    setQuotes([
      ...dbQuotes,
      { id: 'QT-2024-001', customer: 'شركة الأفق للتجارة', date: '2024-03-20', total: 15400, status: 'PENDING', items: 5 },
      { id: 'QT-2024-002', customer: 'مؤسسة البناء الحديث', date: '2024-03-19', total: 4500, status: 'ACCEPTED', items: 2 },
    ]);
  }, []);

  const handleSaveQuote = (data: any) => {
    const newQuote = {
        id: `QT-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
        customer: data.customer,
        date: new Date().toISOString().split('T')[0],
        total: data.total,
        status: 'PENDING',
        items: data.itemsCount // In a real app this would be an array of items
    };
    db.addQuote(newQuote);
    setQuotes([newQuote, ...quotes]);
    setIsModalOpen(false);
  };

  const handleConvert = (id: string) => {
    db.convertQuoteToSale(id);
    setQuotes(prev => prev.map(q => q.id === id ? { ...q, status: 'ACCEPTED' } : q));
    showToast('تم تحويل العرض إلى فاتورة مبيعات بنجاح', 'success');
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'ACCEPTED': return <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold"><CheckCircle size={12}/> مقبول</span>;
      case 'REJECTED': return <span className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold"><XCircle size={12}/> مرفوض</span>;
      default: return <span className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-bold"><Clock size={12}/> قيد الانتظار</span>;
    }
  };

  return (
    <div className="space-y-6">
      <QuoteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveQuote} />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">العروض والأسعار</h1>
          <p className="text-slate-500">إعداد وإدارة عروض الأسعار للعملاء والشركات</p>
        </div>
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => setIsModalOpen(true)}>إنشاء عرض سعر</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <div className="flex justify-between items-center mb-6">
             <h3 className="font-bold text-slate-800">سجل العروض</h3>
          </div>
          <table className="w-full text-right">
             <thead className="bg-slate-50 text-slate-500 text-sm">
               <tr>
                 <th className="p-4">رقم العرض</th>
                 <th className="p-4">العميل</th>
                 <th className="p-4">التاريخ</th>
                 <th className="p-4">عدد الأصناف</th>
                 <th className="p-4">القيمة الإجمالية</th>
                 <th className="p-4">الحالة</th>
                 <th className="p-4">إجراءات</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-100">
               {quotes.map(q => (
                 <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                   <td className="p-4 font-bold text-blue-600 font-mono">{q.id}</td>
                   <td className="p-4 font-bold text-slate-700">{q.customer}</td>
                   <td className="p-4 text-sm text-slate-500">{q.date}</td>
                   <td className="p-4 text-sm">{Array.isArray(q.items) ? q.items.length : q.items}</td>
                   <td className="p-4 font-black">{q.total.toLocaleString()} ر.س</td>
                   <td className="p-4">{getStatusBadge(q.status)}</td>
                   <td className="p-4 flex gap-2">
                     <Button variant="glass" className="h-8 w-8 p-0 flex items-center justify-center rounded-lg"><Printer size={16}/></Button>
                     {q.status === 'PENDING' && (
                        <Button 
                          variant="success" 
                          className="h-8 px-3 text-xs rounded-lg flex items-center gap-1"
                          onClick={() => handleConvert(q.id)}
                        >
                          تحويل لفاتورة <ArrowRight size={12}/>
                        </Button>
                     )}
                   </td>
                 </tr>
               ))}
             </tbody>
          </table>
        </Card>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white border-none">
            <h3 className="font-bold text-purple-100 mb-1">إجمالي العروض النشطة</h3>
            <div className="text-3xl font-black mb-4">
              {quotes.filter(q => q.status === 'PENDING').reduce((acc, q) => acc + q.total, 0).toLocaleString()} ر.س
            </div>
            <p className="text-sm text-purple-200">فرص بيع محتملة في انتظار الموافقة</p>
          </Card>

          <Card>
            <h3 className="font-bold text-slate-800 mb-4">إجراءات سريعة</h3>
            <div className="space-y-3">
              <Button variant="glass" className="w-full justify-start" icon={<FileText size={16}/>}>نموذج عرض سعر فارغ</Button>
              <Button variant="glass" className="w-full justify-start" icon={<Mail size={16}/>}>إرسال عرض بالبريد</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};