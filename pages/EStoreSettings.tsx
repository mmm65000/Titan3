
import React, { useEffect, useState, useRef } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Globe, Palette, Layout, Image as ImageIcon, Save, Copy, CreditCard, Wallet, Banknote, ShoppingBag, ArrowRight, CheckCircle } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Tenant } from '../types';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate } from 'react-router-dom';

export const EStoreSettings = () => {
  const { showToast } = useUI();
  const [storeId, setStoreId] = useState('demo-store');
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  
  const [gateways, setGateways] = useState({
    stripe: false,
    paypal: false,
    cod: true
  });

  useEffect(() => {
    const t = db.getTenant();
    setTenant(t);
    if (t && t.id) {
      setStoreId(t.id);
    }
  }, []);

  const storeUrl = `${window.location.origin}/#/Titan/${String(storeId)}`;

  const copyLink = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleGateway = (gw: keyof typeof gateways) => {
    setGateways(prev => {
        const newState = !prev[gw];
        if (newState && gw !== 'cod') {
            const apiKey = prompt(`الرجاء إدخال مفتاح API الخاص بـ ${String(gw)}:`, "sk_test_...");
            if (!apiKey) return prev;
        }
        return { ...prev, [gw]: newState };
    });
  };

  const handleSave = () => {
    if (tenant) {
      db.updateTenant({...tenant, id: storeId});
      showToast('تم حفظ الإعدادات بنجاح', 'success');
    }
  };

  const handleUploadClick = () => {
     fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && tenant) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = reader.result as string;
              const updatedTenant = { ...tenant, logo: base64String };
              setTenant(updatedTenant);
              db.updateTenant(updatedTenant); // Auto-save logo
          };
          reader.readAsDataURL(file);
      }
  };

  if (!tenant) return <div>جاري التحميل...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">إعدادات المتجر الإلكتروني</h1>
          <p className="text-slate-500">تخصيص مظهر ورابط متجرك على Titan</p>
        </div>
        <Button variant="primary" icon={<Globe size={18} />} onClick={() => window.open(`#/Titan/${storeId}`, '_blank')}>زيارة المتجر</Button>
      </div>

      {/* Quick Action Dashboard */}
      <Card className="bg-gradient-to-r from-slate-900 to-slate-800 text-white border-none">
         <div className="flex items-center justify-between p-2">
            <div>
               <h3 className="text-xl font-bold mb-1">إدارة الطلبات</h3>
               <p className="text-slate-300 text-sm opacity-80">لديك طلبات تحتاج للمراجعة والشحن</p>
            </div>
            <Button 
               className="bg-white text-slate-900 hover:bg-slate-100 border-none shadow-lg" 
               icon={<ShoppingBag size={18}/>}
               onClick={() => navigate('/e-orders')}
            >
               الذهاب للطلبات <ArrowRight size={16} className="ml-2"/>
            </Button>
         </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Layout size={20} className="text-blue-500"/>
              بيانات المتجر العامة
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">اسم المتجر (يظهر للعملاء)</label>
                <Input value={tenant.name} onChange={(e) => setTenant({...tenant, name: e.target.value})} />
              </div>
              
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <label className="block text-sm font-bold text-blue-800 mb-2">رابط المتجر الخاص بك</label>
                <div className="flex gap-2">
                   <div className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-2 text-slate-600 font-mono text-sm flex items-center dir-ltr overflow-hidden">
                     <span className="truncate">{storeUrl}</span>
                   </div>
                   <button onClick={copyLink} className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 px-4">
                      {copied ? <span className="text-xs font-bold">تم النسخ</span> : <Copy size={18} />}
                   </button>
                </div>
                <p className="text-xs text-blue-600 mt-2">يتم تحديث المخزون تلقائياً عند حدوث أي عملية بيع في المتجر.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">معرف المتجر (Slug)</label>
                <div className="flex dir-ltr">
                  <span className="bg-slate-100 border border-r-0 border-slate-300 rounded-l-xl px-3 flex items-center text-slate-500 text-sm">titan.deals/</span>
                  <Input 
                    value={storeId} 
                    onChange={(e) => setStoreId(e.target.value)}
                    className="rounded-l-none" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">رسالة الترحيب</label>
                <textarea className="w-full bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 min-h-[100px]" defaultValue="أهلاً بك في متجرنا! نقدم أفضل المنتجات بأفضل الأسعار." />
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <CreditCard size={20} className="text-green-500"/>
              بوابات الدفع
            </h3>
            <div className="space-y-4">
              {/* Payment Gateways UI */}
              {Object.keys(gateways).map(gw => (
                  <div key={gw} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${gw === 'cod' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                            {gw === 'cod' ? <Banknote size={24}/> : <Wallet size={24}/>}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-700 uppercase">{gw}</h4>
                            <p className="text-xs text-slate-500">{gw === 'cod' ? 'الدفع عند الاستلام' : 'الدفع الإلكتروني'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* @ts-ignore */}
                        {gateways[gw] && <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded flex items-center gap-1"><CheckCircle size={10}/> متصل</span>}
                        <Button 
                            /* @ts-ignore */
                            variant={gateways[gw] ? 'danger' : 'primary'} 
                            size="sm"
                            /* @ts-ignore */
                            onClick={() => handleToggleGateway(gw)}
                        >
                            {/* @ts-ignore */}
                            {gateways[gw] ? 'فصل' : 'تفعيل'}
                        </Button>
                    </div>
                  </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
           <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
           <Card className="text-center">
             <h3 className="font-bold text-slate-800 mb-4">شعار المتجر</h3>
             <div 
                className="w-32 h-32 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-lg cursor-pointer hover:bg-slate-200 transition-colors overflow-hidden relative group" 
                onClick={handleUploadClick}
             >
               {tenant.logo ? (
                   <img src={tenant.logo} alt="Logo" className="w-full h-full object-cover" />
               ) : (
                   <ImageIcon size={32} className="text-slate-400" />
               )}
               <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <p className="text-white text-xs font-bold">تغيير</p>
               </div>
             </div>
             <Button variant="glass" className="w-full text-sm" onClick={handleUploadClick}>رفع صورة جديدة</Button>
           </Card>

           <Button variant="success" className="w-full py-4 shadow-xl" icon={<Save size={20}/>} onClick={handleSave}>
             حفظ التغييرات
           </Button>
        </div>
      </div>
    </div>
  );
};
