import React, { useState } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { MessageCircle, Phone, Mail, FileText, CheckCircle } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

export const Support = () => {
  const { showToast } = useUI();
  const [form, setForm] = useState({ name: '', phone: '', subject: '', details: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!form.subject || !form.details) {
      showToast('يرجى تعبئة الموضوع والتفاصيل', 'warning');
      return;
    }
    
    db.addTicket({
        ...form,
        id: Date.now().toString(),
        date: Date.now(),
        status: 'OPEN'
    });

    setSent(true);
    setTimeout(() => {
      setSent(false);
      setForm({ name: '', phone: '', subject: '', details: '' });
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-black text-slate-800 mb-2">كيف يمكننا مساعدتك؟</h1>
        <p className="text-slate-500 text-lg">فريق دعم Titan متاح لخدمتك على مدار الساعة</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card 
          className="text-center hover:scale-105 transition-transform cursor-pointer"
          onClick={() => window.open('https://tawk.to', '_blank')}
        >
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle size={32} />
          </div>
          <h3 className="font-bold text-lg text-slate-800">المحادثة المباشرة</h3>
          <p className="text-slate-500 text-sm mt-2">تحدث مع أحد ممثلي الخدمة الآن</p>
        </Card>
        <Card className="text-center hover:scale-105 transition-transform cursor-pointer">
          <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail size={32} />
          </div>
          <h3 className="font-bold text-lg text-slate-800">تذكرة دعم</h3>
          <p className="text-slate-500 text-sm mt-2">أرسل مشكلتك وسنرد خلال 24 ساعة</p>
        </Card>
        <Card className="text-center hover:scale-105 transition-transform cursor-pointer">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText size={32} />
          </div>
          <h3 className="font-bold text-lg text-slate-800">دليل الاستخدام</h3>
          <p className="text-slate-500 text-sm mt-2">شروحات فيديو ومقالات مفصلة</p>
        </Card>
      </div>

      <Card>
        <h3 className="text-xl font-bold text-slate-800 mb-6">إرسال استفسار سريع</h3>
        {sent ? (
          <div className="bg-green-50 text-green-700 p-8 rounded-xl text-center border border-green-100 animate-in fade-in">
            <CheckCircle size={48} className="mx-auto mb-4"/>
            <h3 className="text-xl font-bold">تم استلام طلبك بنجاح!</h3>
            <p>سيتم التواصل معك قريباً.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">الاسم</label>
                 <Input 
                   placeholder="اسمك الكامل" 
                   value={form.name} 
                   onChange={e => setForm({...form, name: e.target.value})}
                 />
               </div>
               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">رقم الجوال</label>
                 <Input 
                   placeholder="05xxxxxxxx" 
                   value={form.phone} 
                   onChange={e => setForm({...form, phone: e.target.value})}
                 />
               </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">الموضوع</label>
              <Input 
                placeholder="عنوان المشكلة" 
                value={form.subject} 
                onChange={e => setForm({...form, subject: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">التفاصيل</label>
              <textarea 
                className="w-full bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 min-h-[120px]" 
                placeholder="اشرح المشكلة بالتفصيل..." 
                value={form.details} 
                onChange={e => setForm({...form, details: e.target.value})}
              />
            </div>
            <Button variant="primary" className="w-full py-4" onClick={handleSubmit}>إرسال الطلب</Button>
          </div>
        )}
      </Card>
    </div>
  );
};