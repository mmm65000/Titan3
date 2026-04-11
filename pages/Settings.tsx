import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Tenant } from '../types';
import { Save, Upload, Settings as SettingsIcon, Bell, Lock, Image as ImageIcon } from 'lucide-react';

export const Settings = () => {
  const { showToast } = useUI();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(Notification.permission);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTenant(db.getTenant());
  }, []);

  const handleSave = () => {
    if (tenant) {
      db.updateTenant(tenant);
      showToast('تم حفظ الإعدادات بنجاح', 'success');
      setTimeout(() => window.location.reload(), 1500); // To refresh context
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && tenant) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            setTenant({ ...tenant, logo: base64String });
        };
        reader.readAsDataURL(file);
    }
  };

  const requestNotificationPermission = () => {
    if (!("Notification" in window)) {
      showToast("هذا المتصفح لا يدعم التنبيهات.", "warning");
      return;
    }
    
    Notification.requestPermission().then((permission) => {
      setNotificationPermission(permission);
      if (permission === "granted") {
        new Notification("تم تفعيل التنبيهات بنجاح!", {
          body: "ستتلقى الآن تنبيهات عند انخفاض المخزون أو وصول طلبات جديدة.",
          icon: '/vite.svg'
        });
      }
    });
  };

  const sendTestNotification = () => {
    db.addNotification({
      title: 'تجربة التنبيهات',
      message: 'هذا تنبيه تجريبي للتأكد من عمل النظام بشكل صحيح.',
      type: 'INFO',
      link: '/settings'
    });
  };

  if (!tenant) return <div>جاري التحميل...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <SettingsIcon size={32} className="text-slate-700" />
        <div>
           <h1 className="text-3xl font-black text-slate-800">إعدادات النظام</h1>
           <p className="text-slate-500">تخصيص بيانات المؤسسة، الضرائب، والطباعة</p>
        </div>
      </div>

      <Card>
        <h3 className="text-xl font-bold text-slate-800 mb-6 pb-2 border-b border-slate-100">بيانات المؤسسة</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">اسم المتجر / المؤسسة</label>
            <Input value={tenant.name} onChange={(e) => setTenant({...tenant, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">رقم الهاتف</label>
            <Input value={tenant.phone} onChange={(e) => setTenant({...tenant, phone: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">البريد الإلكتروني</label>
            <Input value={tenant.email} onChange={(e) => setTenant({...tenant, email: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">اسم المالك</label>
            <Input value={tenant.ownerName} onChange={(e) => setTenant({...tenant, ownerName: e.target.value})} />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-6 pb-2 border-b border-slate-100">الإعدادات المالية</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">العملة</label>
              <select 
                className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none"
                value={tenant.currency}
                onChange={(e) => setTenant({...tenant, currency: e.target.value})}
              >
                <option value="SAR">ريال سعودي (SAR)</option>
                <option value="USD">دولار أمريكي (USD)</option>
                <option value="EGP">جنيه مصري (EGP)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">نسبة الضريبة (%)</label>
              <Input 
                type="number" 
                value={tenant.taxRate * 100} 
                onChange={(e) => setTenant({...tenant, taxRate: parseFloat(e.target.value) / 100})} 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">شعار الفاتورة</label>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
              <div className="flex gap-4 items-center">
                  <Button variant="glass" className="flex-1" icon={<Upload size={16} />} onClick={() => fileInputRef.current?.click()}>
                      رفع صورة
                  </Button>
                  {tenant.logo && (
                      <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
                          <img src={tenant.logo} alt="Invoice Logo" className="w-full h-full object-contain" />
                      </div>
                  )}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-6 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Bell size={20} className="text-blue-500" />
            التنبيهات والإشعارات
          </h3>
          <div className="space-y-6">
             <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div>
                   <h4 className="font-bold text-slate-700">تنبيهات المتصفح (Push)</h4>
                   <p className="text-xs text-slate-500 mt-1">
                     الحالة الحالية: 
                     <span className={`font-bold mx-1 ${notificationPermission === 'granted' ? 'text-green-600' : 'text-red-500'}`}>
                       {notificationPermission === 'granted' ? 'مفعل' : (notificationPermission === 'denied' ? 'محظور' : 'غير مفعل')}
                     </span>
                   </p>
                </div>
                {notificationPermission !== 'granted' && (
                   <Button size="sm" variant="primary" onClick={requestNotificationPermission}>تفعيل</Button>
                )}
                {notificationPermission === 'granted' && (
                   <Button size="sm" variant="glass" onClick={sendTestNotification}>تجربة</Button>
                )}
             </div>

             <div className="space-y-2">
                <div className="flex items-center gap-2">
                   <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                   <span className="text-sm text-slate-700">تنبيه عند انخفاض المخزون</span>
                </div>
                <div className="flex items-center gap-2">
                   <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                   <span className="text-sm text-slate-700">تنبيه عند استلام طلب جديد</span>
                </div>
             </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button variant="primary" onClick={handleSave} icon={<Save size={18} />} className="px-8">
          حفظ التغييرات
        </Button>
      </div>
    </div>
  );
};