import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Bot, MessageSquare, Save, Power, Settings } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

export const Chatbot = () => {
  const { showToast } = useUI();
  const [config, setConfig] = useState({
    enabled: true,
    welcomeMessage: 'مرحباً بك! كيف يمكنني مساعدتك اليوم؟',
    workingHours: '9:00 AM - 10:00 PM',
    autoReplyOffline: 'نحن حالياً خارج ساعات العمل، سنرد عليك قريباً.'
  });

  const [faqs, setFaqs] = useState([
    { question: 'ما هي طرق الدفع؟', answer: 'نقبل الدفع عبر مدى، فيزا، والدفع عند الاستلام.' },
    { question: 'كم مدة التوصيل؟', answer: 'التوصيل داخل الرياض خلال 24 ساعة، وباقي المدن 3-5 أيام.' },
  ]);

  useEffect(() => {
    const savedConfig = db.getChatbotConfig();
    if(savedConfig && savedConfig.enabled !== undefined) {
        setConfig(savedConfig);
    }
  }, []);

  const handleSave = () => {
    db.saveChatbotConfig({ ...config, faqs });
    showToast('تم حفظ إعدادات الرد الآلي بنجاح', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الرد الآلي (Chatbot)</h1>
          <p className="text-slate-500">إعداد مساعد الذكاء الاصطناعي لخدمة العملاء</p>
        </div>
        <div className="flex items-center gap-3">
           <span className={`text-sm font-bold ${config.enabled ? 'text-green-600' : 'text-slate-400'}`}>{config.enabled ? 'نشط' : 'متوقف'}</span>
           <button 
             onClick={() => setConfig({...config, enabled: !config.enabled})}
             className={`w-14 h-8 rounded-full p-1 transition-colors ${config.enabled ? 'bg-green-500' : 'bg-slate-300'}`}
           >
             <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${config.enabled ? '-translate-x-6' : 'translate-x-0'}`}></div>
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {/* Preview */}
         <div className="order-last md:order-first">
            <div className="bg-white border-8 border-slate-800 rounded-[3rem] h-[600px] overflow-hidden shadow-2xl relative flex flex-col">
               <div className="bg-slate-800 h-8 w-full absolute top-0 left-0 z-10 flex justify-center items-center">
                  <div className="w-20 h-4 bg-black rounded-full"></div>
               </div>
               <div className="bg-blue-600 p-6 pt-12 text-white">
                  <div className="flex items-center gap-2">
                     <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <Bot size={24} />
                     </div>
                     <div>
                        <h4 className="font-bold text-sm">المساعد الذكي</h4>
                        <span className="text-[10px] text-blue-200">يتم الرد فوراً</span>
                     </div>
                  </div>
               </div>
               <div className="flex-1 bg-[#f0f2f5] p-4 space-y-4 overflow-y-auto">
                  <div className="flex justify-start">
                     <div className="bg-white p-3 rounded-2xl rounded-tr-none shadow-sm text-xs text-slate-700 max-w-[80%]">
                        {config.welcomeMessage}
                     </div>
                  </div>
                  <div className="flex justify-end">
                     <div className="bg-blue-600 text-white p-3 rounded-2xl rounded-tl-none shadow-sm text-xs max-w-[80%]">
                        كم مدة التوصيل؟
                     </div>
                  </div>
                  <div className="flex justify-start">
                     <div className="bg-white p-3 rounded-2xl rounded-tr-none shadow-sm text-xs text-slate-700 max-w-[80%]">
                        {faqs[1]?.answer || '...'}
                     </div>
                  </div>
               </div>
               <div className="p-3 bg-white border-t">
                  <div className="h-10 bg-slate-100 rounded-full w-full"></div>
               </div>
            </div>
         </div>

         {/* Settings */}
         <div className="md:col-span-2 space-y-6">
            <Card>
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Settings className="text-blue-500" /> الإعدادات العامة
               </h3>
               <div className="space-y-4">
                  <div>
                     <label className="block text-sm font-bold text-slate-700 mb-2">رسالة الترحيب</label>
                     <textarea 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 h-24 outline-none focus:ring-2 focus:ring-blue-400"
                        value={config.welcomeMessage}
                        onChange={e => setConfig({...config, welcomeMessage: e.target.value})}
                     />
                  </div>
                  <div>
                     <label className="block text-sm font-bold text-slate-700 mb-2">الرد التلقائي خارج الدوام</label>
                     <textarea 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 h-24 outline-none focus:ring-2 focus:ring-blue-400"
                        value={config.autoReplyOffline}
                        onChange={e => setConfig({...config, autoReplyOffline: e.target.value})}
                     />
                  </div>
               </div>
            </Card>

            <Card>
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <MessageSquare className="text-purple-500" /> الأسئلة الشائعة (FAQ)
               </h3>
               <div className="space-y-4">
                  {faqs.map((faq, idx) => (
                     <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <Input 
                           value={faq.question} 
                           className="mb-2 font-bold"
                           onChange={e => {
                              const newFaqs = [...faqs];
                              newFaqs[idx].question = e.target.value;
                              setFaqs(newFaqs);
                           }}
                        />
                        <Input 
                           value={faq.answer} 
                           className="text-sm text-slate-600"
                           onChange={e => {
                              const newFaqs = [...faqs];
                              newFaqs[idx].answer = e.target.value;
                              setFaqs(newFaqs);
                           }}
                        />
                     </div>
                  ))}
                  <Button variant="glass" className="w-full" onClick={() => setFaqs([...faqs, { question: 'سؤال جديد؟', answer: 'الإجابة هنا' }])}>+ إضافة سؤال</Button>
               </div>
            </Card>

            <Button variant="primary" className="w-full py-4" icon={<Save size={20}/>} onClick={handleSave}>حفظ التغييرات</Button>
         </div>
      </div>
    </div>
  );
};