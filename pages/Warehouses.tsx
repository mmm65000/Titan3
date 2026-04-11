import React, { useState, useEffect } from 'react';
import { Card, Button, Input, ConfirmModal } from '../components/GlassUI';
import { MapPin, Box, Users, ArrowRightLeft, Settings, Building2, Plus, X, Save, Edit } from 'lucide-react';
import { db } from '../services/mockDb';

const BranchModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (b: any) => void }) => {
  const [form, setForm] = useState({ name: '', type: 'BRANCH', location: '', stockValue: 0, staff: 0, status: 'ACTIVE' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">إضافة فرع / مستودع جديد</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <div className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الاسم</label>
             <Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">النوع</label>
             <select 
               className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none"
               value={form.type}
               onChange={(e) => setForm({...form, type: e.target.value})}
             >
               <option value="BRANCH">فرع (نقطة بيع)</option>
               <option value="WAREHOUSE">مستودع رئيسي</option>
             </select>
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الموقع</label>
             <Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
           </div>
           
           <Button type="submit" variant="primary" className="w-full mt-2" icon={<Save size={18}/>} onClick={() => onSave({...form, id: Date.now().toString()})}>
             حفظ
           </Button>
        </div>
      </div>
    </div>
  );
};

// Modal for branch settings simulation
const BranchSettingsModal = ({ isOpen, onClose, branch }: any) => {
    if(!isOpen || !branch) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                <h3 className="text-xl font-bold mb-4">إعدادات {branch.name}</h3>
                <div className="space-y-4">
                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked readOnly className="w-5 h-5 text-blue-600" />
                        <span>تفعيل الطلبات من هذا الفرع</span>
                    </label>
                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked readOnly className="w-5 h-5 text-blue-600" />
                        <span>السماح بالنقل للخارج</span>
                    </label>
                    <Button variant="primary" className="w-full" onClick={onClose}>حفظ</Button>
                </div>
            </div>
        </div>
    );
}

export const Warehouses = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [settingsBranch, setSettingsBranch] = useState<any>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingTransferBranch, setPendingTransferBranch] = useState<string | null>(null);

  useEffect(() => {
    setBranches(db.getBranches());
  }, []);

  const handleSave = (branch: any) => {
    db.addBranch(branch);
    setBranches(db.getBranches());
    setIsModalOpen(false);
  };

  const handleTransferClick = (branchName: string) => {
      // In a real app this would route to transfer page with pre-filled source
      setPendingTransferBranch(branchName);
      setIsConfirmOpen(true);
  };

  const executeTransfer = () => {
    window.location.hash = '#/inventory?action=transfer';
    setIsConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="تأكيد التحويل"
        message={`هل تريد بدء نقل مخزون من ${pendingTransferBranch}؟`}
        onConfirm={executeTransfer}
        onCancel={() => setIsConfirmOpen(false)}
      />
      <BranchModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} />
      <BranchSettingsModal isOpen={!!settingsBranch} onClose={() => setSettingsBranch(null)} branch={settingsBranch} />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الفروع والمستودعات</h1>
          <p className="text-slate-500">إدارة مواقع المخزون ونقاط البيع</p>
        </div>
        <Button variant="primary" icon={<Building2 size={18}/>} onClick={() => setIsModalOpen(true)}>إضافة فرع جديد</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {branches.map(branch => (
          <Card key={branch.id} className="relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-blue-500"></div>
            <div className="flex justify-between items-start mb-6 pl-4">
               <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-2xl ${branch.type === 'BRANCH' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                    {branch.type === 'BRANCH' ? <MapPin size={24} /> : <Box size={24} />}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{branch.name}</h3>
                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      <MapPin size={12}/> {branch.location}
                    </p>
                  </div>
               </div>
               <span className={`px-3 py-1 rounded-full text-xs font-bold ${branch.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                 {branch.status === 'ACTIVE' ? 'نشط' : 'صيانة'}
               </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 pl-4">
              <div className="bg-slate-50 p-3 rounded-xl">
                 <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Box size={12}/> قيمة المخزون</p>
                 <p className="text-lg font-black text-slate-800">{branch.stockValue.toLocaleString()} ر.س</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl">
                 <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Users size={12}/> الموظفين</p>
                 <p className="text-lg font-black text-slate-800">{branch.staff} موظف</p>
              </div>
            </div>

            <div className="flex gap-3 pl-4">
              <Button variant="glass" className="flex-1 text-sm" icon={<Settings size={14}/>} onClick={() => setSettingsBranch(branch)}>إعدادات</Button>
              <Button variant="glass" className="flex-1 text-sm" icon={<ArrowRightLeft size={14}/>} onClick={() => handleTransferClick(branch.name)}>تحويل مخزون</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};