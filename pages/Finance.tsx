import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { Transaction } from '../types';
import { ArrowUpRight, ArrowDownLeft, FileText, PieChart, X, Save } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const TransactionModal = ({ isOpen, onClose, type, onSave }: { isOpen: boolean; onClose: () => void; type: 'INCOME' | 'EXPENSE'; onSave: (t: Transaction) => void }) => {
  const [formData, setFormData] = useState({ category: '', amount: 0, description: '' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">
             {type === 'INCOME' ? 'تسجيل إيراد جديد' : 'تسجيل مصروف جديد'}
           </h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave({ ...formData, id: Date.now().toString(), type, date: Date.now() }); }} className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">التصنيف</label>
             <Input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder={type === 'INCOME' ? 'مبيعات خارجية، استثمار...' : 'إيجار، رواتب، كهرباء...'} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">المبلغ</label>
             <Input type="number" required value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الوصف</label>
             <Input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
           </div>
           
           <Button type="submit" variant={type === 'INCOME' ? 'success' : 'danger'} className="w-full mt-2" icon={<Save size={18}/>}>حفظ العملية</Button>
        </form>
      </div>
    </div>
  );
}

export const Finance = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [modalType, setModalType] = useState<'INCOME' | 'EXPENSE' | null>(null);

  useEffect(() => {
    setTransactions(db.getTransactions());
  }, []);

  const handleSaveTransaction = (tx: Transaction) => {
    db.addTransaction(tx);
    setTransactions(db.getTransactions());
    setModalType(null);
  };

  const income = transactions.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);

  const chartData = [
    { name: 'الإيرادات', amount: income, color: '#10b981' },
    { name: 'المصروفات', amount: expense, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      <TransactionModal 
        isOpen={!!modalType} 
        onClose={() => setModalType(null)} 
        type={modalType || 'INCOME'} 
        onSave={handleSaveTransaction} 
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الإدارة المالية</h1>
          <p className="text-slate-500">تتبع الإيرادات، المصروفات، والأرباح</p>
        </div>
        <div className="flex gap-3">
            <Button variant="danger" icon={<ArrowDownLeft size={18} />} onClick={() => setModalType('EXPENSE')}>تسجيل مصروف</Button>
            <Button variant="success" icon={<ArrowUpRight size={18} />} onClick={() => setModalType('INCOME')}>تسجيل إيراد</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none">
          <p className="text-emerald-100 mb-1">إجمالي الإيرادات</p>
          <h2 className="text-3xl font-black">{income.toLocaleString()} ر.س</h2>
        </Card>
        <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white border-none">
          <p className="text-red-100 mb-1">إجمالي المصروفات</p>
          <h2 className="text-3xl font-black">{expense.toLocaleString()} ر.س</h2>
        </Card>
        <Card className="bg-white">
          <p className="text-slate-500 mb-1">صافي الربح</p>
          <h2 className={`text-3xl font-black ${(income - expense) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {(income - expense).toLocaleString()} ر.س
          </h2>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-bold text-slate-800 mb-4">تحليل مالي</h3>
          <div className="h-[250px] w-full" dir="ltr">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData}>
                 <XAxis dataKey="name" />
                 <YAxis />
                 <Tooltip />
                 <Bar dataKey="amount" radius={[10, 10, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold text-slate-800 mb-4">أحدث العمليات</h3>
          <div className="space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl border border-transparent hover:border-slate-100 transition-all">
                 <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-lg ${tx.type === 'INCOME' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                     {tx.type === 'INCOME' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                   </div>
                   <div>
                     <p className="font-bold text-slate-700">{tx.category}</p>
                     <p className="text-xs text-slate-400">{tx.description}</p>
                   </div>
                 </div>
                 <div className="text-left">
                   <p className={`font-bold ${tx.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                     {tx.type === 'INCOME' ? '+' : '-'}{tx.amount}
                   </p>
                   <p className="text-xs text-slate-400">{new Date(tx.date).toLocaleDateString('ar-SA')}</p>
                 </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};