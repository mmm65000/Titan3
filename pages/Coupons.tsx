import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Ticket, Copy, Plus, Calendar, Trash2 } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

interface Coupon {
  id: string;
  code: string;
  discount: number;
  type: 'PERCENTAGE' | 'FIXED';
  expiry: string;
  usageCount: number;
  status: 'ACTIVE' | 'EXPIRED';
}

export const Coupons = () => {
  const { showToast } = useUI();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newCode, setNewCode] = useState('');

  useEffect(() => {
    setCoupons(db.getCoupons());
  }, []);

  const addCoupon = () => {
    if (!newCode) return;
    const newCoupon: Coupon = {
      id: Date.now().toString(),
      code: newCode.toUpperCase(),
      discount: 10,
      type: 'PERCENTAGE',
      expiry: '2024-12-31',
      usageCount: 0,
      status: 'ACTIVE'
    };
    db.addCoupon(newCoupon);
    setCoupons([...coupons, newCoupon]);
    setNewCode('');
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast('تم نسخ الكود: ' + code, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">كوبونات الخصم</h1>
          <p className="text-slate-500">إدارة الرموز الترويجية وحملات الخصم</p>
        </div>
        <div className="flex gap-2">
           <Input 
             placeholder="كود جديد (مثال: SAVE20)" 
             value={newCode} 
             onChange={e => setNewCode(e.target.value)}
             className="w-48"
           />
           <Button variant="primary" icon={<Plus size={18}/>} onClick={addCoupon}>إنشاء</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map(coupon => (
          <Card key={coupon.id} className={`relative overflow-hidden group ${coupon.status === 'EXPIRED' ? 'opacity-75 grayscale' : ''}`}>
             {/* Decorative Circles */}
             <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#eef2f6] rounded-full z-10"></div>
             <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#eef2f6] rounded-full z-10"></div>
             
             <div className="border-b-2 border-dashed border-slate-200 pb-4 mb-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                   <div className={`p-2 rounded-lg ${coupon.status === 'ACTIVE' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-500'}`}>
                     <Ticket size={24} />
                   </div>
                   <div>
                     <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${coupon.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                       {coupon.status === 'ACTIVE' ? 'نشط' : 'منتهي'}
                     </span>
                   </div>
                </div>
                <button onClick={() => copyCode(coupon.code)} className="text-slate-400 hover:text-blue-500">
                  <Copy size={18} />
                </button>
             </div>

             <div className="text-center mb-6">
                <h3 className="text-2xl font-black text-slate-800 tracking-wider mb-1">{coupon.code}</h3>
                <p className="text-slate-500 font-bold">
                  خصم {coupon.discount}{coupon.type === 'PERCENTAGE' ? '%' : ' ر.س'}
                </p>
             </div>

             <div className="flex justify-between items-center text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
                <div className="flex items-center gap-1">
                   <Calendar size={14} />
                   <span>ينتهي: {coupon.expiry}</span>
                </div>
                <div>
                   تم الاستخدام: <span className="font-bold text-slate-800">{coupon.usageCount}</span>
                </div>
             </div>
          </Card>
        ))}
      </div>
    </div>
  );
};