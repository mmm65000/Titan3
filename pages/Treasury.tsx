import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Landmark, Wallet, ArrowRightLeft, TrendingUp, TrendingDown, Save } from 'lucide-react';

export const Treasury = () => {
  const { showToast } = useUI();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferData, setTransferData] = useState({ from: '', to: '', amount: 0 });

  useEffect(() => {
    setAccounts(db.getAccounts());
  }, [showTransfer]); // Reload when transfer modal closes/changes

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferData.from === transferData.to) {
        showToast('لا يمكن التحويل لنفس الحساب', 'error');
        return;
    }
    const success = db.transferFunds(transferData.from, transferData.to, transferData.amount);
    if (success) {
      showToast('تم التحويل بنجاح', 'success');
      setShowTransfer(false);
      setTransferData({ from: '', to: '', amount: 0 });
    } else {
      showToast('رصيد الحساب المحول منه غير كافٍ', 'error');
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الخزينة والبنوك</h1>
          <p className="text-slate-500">إدارة السيولة النقدية والحسابات البنكية</p>
        </div>
        <Button variant="primary" icon={<ArrowRightLeft size={18}/>} onClick={() => setShowTransfer(!showTransfer)}>
           {showTransfer ? 'إلغاء التحويل' : 'تحويل رصيد'}
        </Button>
      </div>

      {showTransfer && (
        <Card className="animate-in fade-in slide-in-from-top-4 duration-300 border-2 border-blue-100 bg-blue-50/50">
           <form onSubmit={handleTransfer} className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-1">من حساب</label>
                <select 
                  className="w-full p-3 bg-white rounded-xl border border-slate-200 outline-none"
                  value={transferData.from}
                  onChange={(e) => setTransferData({...transferData, from: e.target.value})}
                  required
                >
                  <option value="">اختر الحساب...</option>
                  {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name} ({acc.balance})</option>)}
                </select>
              </div>
              <div className="flex items-center justify-center pb-3">
                 <ArrowRightLeft className="text-slate-400" />
              </div>
              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-1">إلى حساب</label>
                <select 
                  className="w-full p-3 bg-white rounded-xl border border-slate-200 outline-none"
                  value={transferData.to}
                  onChange={(e) => setTransferData({...transferData, to: e.target.value})}
                  required
                >
                  <option value="">اختر الحساب...</option>
                  {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                </select>
              </div>
              <div className="flex-1 w-full">
                <label className="block text-sm font-bold text-slate-700 mb-1">المبلغ</label>
                <Input type="number" required value={transferData.amount} onChange={(e) => setTransferData({...transferData, amount: Number(e.target.value)})} />
              </div>
              <Button type="submit" variant="primary" icon={<Save size={18}/>}>تأكيد</Button>
           </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {/* Total Summary */}
         <Card className="md:col-span-3 bg-gradient-to-r from-slate-800 to-slate-900 text-white border-none">
            <div className="flex justify-between items-center">
               <div>
                 <p className="text-slate-400 mb-1">إجمالي السيولة النقدية</p>
                 <h2 className="text-4xl font-black">{totalBalance.toLocaleString()} <span className="text-xl font-medium text-slate-500">ر.س</span></h2>
               </div>
               <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
                 <Wallet size={32} className="text-white" />
               </div>
            </div>
         </Card>

         {/* Individual Accounts */}
         {accounts.map(acc => (
           <Card key={acc.id} className="relative overflow-hidden group">
              <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-20 ${acc.type === 'BANK' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                 <div className={`p-3 rounded-xl ${acc.type === 'BANK' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                    {acc.type === 'BANK' ? <Landmark size={24} /> : <Wallet size={24} />}
                 </div>
                 <span className="text-xs bg-slate-100 px-2 py-1 rounded-lg text-slate-500 font-bold">{acc.type}</span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-800 mb-1">{acc.name}</h3>
              <p className="text-2xl font-black text-slate-800 mb-4">{acc.balance.toLocaleString()} ر.س</p>
              
              <div className="flex gap-2">
                 <span className="text-xs flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded"><TrendingUp size={12}/> إيداع</span>
                 <span className="text-xs flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded"><TrendingDown size={12}/> سحب</span>
              </div>
           </Card>
         ))}
      </div>
    </div>
  );
};