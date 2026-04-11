
import React, { useState, useEffect } from 'react';
import { Card, Button, Input, ConfirmationModal } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { Customer } from '../types';
import { Search, UserPlus, Phone, Mail, Star, History, Trash2, X, Save } from 'lucide-react';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate } from 'react-router-dom';

const CustomerModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (c: Customer) => void }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">إضافة عميل جديد</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave({ ...formData, id: Date.now().toString(), loyaltyPoints: 0, totalSpent: 0, lastVisit: Date.now(), status: 'ACTIVE' }); }} className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الاسم</label>
             <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">رقم الهاتف</label>
             <Input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
             <Input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
           </div>
           
           <Button type="submit" variant="primary" className="w-full mt-2" icon={<Save size={18}/>}>حفظ العميل</Button>
        </form>
      </div>
    </div>
  );
}

export const CRM = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setCustomers(db.getCustomers());
  }, []);

  const handleDelete = () => {
    if (deleteId) {
      db.deleteCustomer(deleteId);
      setCustomers(db.getCustomers());
      setDeleteId(null);
    }
  };

  const handleSaveCustomer = (customer: Customer) => {
    db.addCustomer(customer);
    setCustomers(db.getCustomers());
    setModalOpen(false);
  };

  const openWhatsApp = (phone: string) => {
    // Basic format cleaner
    const cleanPhone = phone.replace(/[^0-9]/g, ''); 
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <ConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="حذف العميل"
        message="هل أنت متأكد من رغبتك في حذف هذا العميل؟ سيتم فقدان جميع بياناته بما في ذلك نقاط الولاء."
      />

      <CustomerModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSaveCustomer} />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">إدارة العملاء</h1>
          <p className="text-slate-500">قاعدة بيانات العملاء وبرامج الولاء</p>
        </div>
        <Button variant="primary" icon={<UserPlus size={18} />} onClick={() => setModalOpen(true)}>عميل جديد</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map(customer => (
          <Card key={customer.id} className="hover:shadow-lg transition-shadow relative">
            <button 
              onClick={() => setDeleteId(customer.id)} 
              className="absolute top-4 left-4 text-slate-300 hover:text-red-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>

            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{customer.name}</h3>
                  <span className="text-xs text-slate-500">منذ {new Date(customer.lastVisit).toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
              <div className="bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                <Star size={12} fill="currentColor" />
                {customer.loyaltyPoints} نقطة
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Phone size={14} />
                <span>{customer.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Mail size={14} />
                <span>{customer.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <History size={14} />
                <span>إجمالي المشتريات: <span className="font-bold text-slate-800">{customer.totalSpent} ر.س</span></span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="glass" className="flex-1 text-sm" onClick={() => navigate('/sales-history')}>سجل المبيعات</Button>
              <Button variant="glass" className="flex-1 text-sm text-green-600 bg-green-50 border-green-200" onClick={() => openWhatsApp(customer.phone)}>واتساب</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
