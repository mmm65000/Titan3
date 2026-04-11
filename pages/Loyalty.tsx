import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Gift, Award, TrendingUp, Settings, Users, Crown, Star } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

export const Loyalty = () => {
  const { showToast } = useUI();
  const [tiers, setTiers] = useState([
    { name: 'البرونزي', minPoints: 0, multiplier: 1, color: 'from-orange-400 to-amber-600' },
    { name: 'الفضي', minPoints: 1000, multiplier: 1.5, color: 'from-slate-300 to-slate-500' },
    { name: 'الذهبي', minPoints: 5000, multiplier: 2, color: 'from-yellow-300 to-yellow-500' },
  ]);

  const [settings, setSettings] = useState({
    pointsPerCurrency: 1, // 1 Point for every 1 SAR
    redemptionRate: 0.1, // 10 Points = 1 SAR
  });

  useEffect(() => {
    const saved = db.getLoyaltySettings();
    if(saved && saved.pointsPerCurrency) {
        setSettings(saved);
    }
  }, []);

  const handleSave = () => {
    db.saveLoyaltySettings(settings);
    showToast('تم حفظ إعدادات الولاء بنجاح', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">برامج الولاء والمكافآت</h1>
          <p className="text-slate-500">إعداد نظام النقاط ومستويات العملاء لزيادة الارتباط</p>
        </div>
        <Button variant="primary" icon={<Settings size={18} />} onClick={handleSave}>حفظ الإعدادات</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-pink-500 to-rose-600 text-white border-none">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-pink-100 text-sm mb-1">إجمالي النقاط المكتسبة</p>
              <h2 className="text-3xl font-black">154,000</h2>
            </div>
            <div className="p-3 bg-white/20 rounded-xl"><Star size={24} fill="currentColor"/></div>
          </div>
          <p className="text-xs text-pink-200 mt-2">خلال هذا الشهر</p>
        </Card>
        <Card className="bg-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm mb-1">النقاط المستبدلة</p>
              <h2 className="text-3xl font-black text-slate-800">42,500</h2>
            </div>
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><Gift size={24}/></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">ما يعادل 4,250 ر.س خصومات</p>
        </Card>
        <Card className="bg-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm mb-1">العملاء النشطين</p>
              <h2 className="text-3xl font-black text-slate-800">850</h2>
            </div>
            <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Users size={24}/></div>
          </div>
          <p className="text-xs text-green-500 mt-2 flex items-center gap-1"><TrendingUp size={12}/> +12% نمو</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tiers Configuration */}
        <Card>
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Crown className="text-amber-500" />
            مستويات العملاء (Tiers)
          </h3>
          <div className="space-y-4">
            {tiers.map((tier, idx) => (
              <div key={idx} className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl relative overflow-hidden group">
                <div className={`absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b ${tier.color}`}></div>
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${tier.color} flex items-center justify-center text-white shadow-md`}>
                  <Award size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-lg text-slate-800">{tier.name}</h4>
                  <div className="flex gap-4 text-sm text-slate-500 mt-1">
                    <span>الحد الأدنى: <strong>{tier.minPoints}</strong> نقطة</span>
                    <span>المضاعف: <strong>{tier.multiplier}x</strong></span>
                  </div>
                </div>
                <Button variant="glass" className="h-8 text-xs">تعديل</Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Rules Configuration */}
        <Card>
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Settings className="text-blue-500" />
            قواعد الاحتساب
          </h3>
          <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
               <label className="block text-sm font-bold text-slate-700 mb-2">قيمة اكتساب النقاط</label>
               <div className="flex items-center gap-3">
                 <span className="text-slate-500">كل</span>
                 <Input 
                   type="number" 
                   value={1} 
                   className="w-20 text-center"
                   disabled
                 />
                 <span className="font-bold text-slate-800">ريال سعودي</span>
                 <span className="text-slate-500">=</span>
                 <Input 
                   type="number" 
                   value={settings.pointsPerCurrency} 
                   onChange={(e) => setSettings({...settings, pointsPerCurrency: Number(e.target.value)})}
                   className="w-20 text-center font-bold text-blue-600"
                 />
                 <span className="font-bold text-slate-800">نقطة</span>
               </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
               <label className="block text-sm font-bold text-slate-700 mb-2">قيمة استبدال النقاط</label>
               <div className="flex items-center gap-3">
                 <span className="text-slate-500">كل</span>
                 <Input 
                   type="number" 
                   value={100} 
                   className="w-20 text-center"
                   disabled
                 />
                 <span className="font-bold text-slate-800">نقطة</span>
                 <span className="text-slate-500">=</span>
                 <Input 
                   type="number" 
                   value={settings.redemptionRate * 100} 
                   onChange={(e) => setSettings({...settings, redemptionRate: Number(e.target.value) / 100})}
                   className="w-20 text-center font-bold text-green-600"
                 />
                 <span className="font-bold text-slate-800">ريال سعودي</span>
               </div>
               <p className="text-xs text-slate-400 mt-2">يتم احتساب الخصم تلقائياً عند الدفع.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};