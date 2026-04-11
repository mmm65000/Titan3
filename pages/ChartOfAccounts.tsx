import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { Folder, FileText, ChevronRight, ChevronDown, Plus, Save, X } from 'lucide-react';

const AccountNode: React.FC<{ node: any, level?: number }> = ({ node, level = 0 }) => {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="select-none">
      <div 
        className={`flex items-center justify-between p-3 my-1 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer ${level === 0 ? 'bg-slate-50 mb-2' : ''}`}
        style={{ paddingRight: `${level * 20 + 12}px` }}
        onClick={() => setIsOpen(!isOpen)}
      >
         <div className="flex items-center gap-2">
            {hasChildren && (
               <div className="text-slate-400">
                  {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
               </div>
            )}
            {!hasChildren && <div className="w-4" />}
            <div className={`p-1.5 rounded-lg ${hasChildren ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-600'}`}>
               {hasChildren ? <Folder size={16} /> : <FileText size={16} />}
            </div>
            <div>
               <span className="font-mono text-xs text-slate-400 ml-2">{node.code}</span>
               <span className={`font-bold text-sm ${level === 0 ? 'text-slate-800' : 'text-slate-600'}`}>{node.name}</span>
            </div>
         </div>
         {node.balance !== undefined && (
            <span className="font-mono font-bold text-sm text-slate-700">{node.balance.toLocaleString()}</span>
         )}
      </div>
      
      {isOpen && hasChildren && (
         <div>
            {node.children.map((child: any) => (
               <AccountNode key={child.id} node={child} level={level + 1} />
            ))}
         </div>
      )}
    </div>
  );
};

const AccountModal = ({ isOpen, onClose, onSave, existingAccounts }: { isOpen: boolean; onClose: () => void; onSave: (acc: any) => void, existingAccounts: any[] }) => {
  const [form, setForm] = useState({ name: '', code: '', type: 'ASSET', balance: 0 });
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const getAllCodes = (nodes: any[]): string[] => {
    let codes: string[] = [];
    nodes.forEach(node => {
      codes.push(node.code);
      if (node.children && node.children.length > 0) {
        codes = [...codes, ...getAllCodes(node.children)];
      }
    });
    return codes;
  };

  const validate = () => {
    // Format check: only numbers and periods
    const codeRegex = /^[0-9.]+$/;
    if (!codeRegex.test(form.code)) {
      setError('كود الحساب يجب أن يحتوي على أرقام ونقاط فقط (مثال: 1.1.1)');
      return false;
    }

    // Uniqueness check
    const allCodes = getAllCodes(existingAccounts);
    if (allCodes.includes(form.code)) {
      setError('كود الحساب هذا مستخدم بالفعل. يرجى اختيار كود فريد.');
      return false;
    }

    if (!form.name.trim()) {
      setError('يرجى إدخال اسم الحساب');
      return false;
    }

    setError(null);
    return true;
  };

  const handleSave = () => {
    if (validate()) {
      onSave({...form, id: Date.now().toString()});
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">إضافة حساب جديد</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl animate-shake">
            {error}
          </div>
        )}

        <div className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">اسم الحساب</label>
             <Input required value={form.name} onChange={e => { setForm({...form, name: e.target.value}); setError(null); }} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الكود</label>
             <Input required placeholder="مثال: 1.1.1" value={form.code} onChange={e => { setForm({...form, code: e.target.value}); setError(null); }} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">النوع</label>
             <select 
               className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none"
               value={form.type}
               onChange={(e) => setForm({...form, type: e.target.value})}
             >
               <option value="ASSET">أصول</option>
               <option value="LIABILITY">خصوم</option>
               <option value="EQUITY">حقوق ملكية</option>
               <option value="INCOME">إيرادات</option>
               <option value="EXPENSE">مصروفات</option>
             </select>
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الرصيد الافتتاحي</label>
             <Input type="number" value={form.balance} onChange={e => setForm({...form, balance: Number(e.target.value)})} />
           </div>
           
           <Button type="submit" variant="primary" className="w-full mt-2" icon={<Save size={18}/>} onClick={handleSave}>
             حفظ
           </Button>
        </div>
      </div>
    </div>
  );
};

export const ChartOfAccounts = () => {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setAccounts(db.getChartOfAccounts());
  }, []);

  const handleSave = (account: any) => {
    db.addAccount(account);
    setAccounts(db.getChartOfAccounts());
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <AccountModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        existingAccounts={accounts}
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">شجرة الحسابات</h1>
          <p className="text-slate-500">الدليل المحاسبي والهيكل المالي للمؤسسة</p>
        </div>
        <Button variant="primary" icon={<Plus size={18}/>} onClick={() => setIsModalOpen(true)}>حساب جديد</Button>
      </div>

      <Card>
         <div className="space-y-1">
            {accounts.map(acc => <AccountNode key={acc.id} node={acc} />)}
         </div>
      </Card>
    </div>
  );
};