
import React, { useState } from 'react';
import { Card, Button, ConfirmModal } from '../components/GlassUI';
import { Check, Star, ShieldCheck, AlertTriangle, Loader2 } from 'lucide-react';
import { useUI } from '../contexts/UIContext';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useLocation } from 'react-router-dom';

const PlanCard = ({ title, price, features, recommended = false, onSelect }: any) => (
  <Card className={`relative ${recommended ? 'border-2 border-blue-500 scale-105 shadow-2xl' : ''}`}>
    {recommended && (
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
        الأكثر شعبية
      </div>
    )}
    <h3 className="text-xl font-bold text-slate-800 text-center mb-2">{title}</h3>
    <div className="text-center mb-6">
      <span className="text-4xl font-black text-slate-900">{price}</span>
      <span className="text-slate-500"> / شهرياً</span>
    </div>
    <ul className="space-y-3 mb-8">
      {features.map((feat: string, idx: number) => (
        <li key={idx} className="flex items-center gap-2 text-sm text-slate-600">
          <div className="bg-green-100 text-green-600 rounded-full p-1"><Check size={12} /></div>
          {feat}
        </li>
      ))}
    </ul>
    <Button variant={recommended ? 'primary' : 'glass'} className="w-full" onClick={onSelect}>
      اختر الباقة
    </Button>
  </Card>
);

export const Subscription = () => {
  const { showToast } = useUI();
  const location = useLocation();
  const isExpired = location.search.includes('expired=true');
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelectPlan = (plan: string) => {
    setSelectedPlan(plan);
    setIsConfirmOpen(true);
  };

  const executeSubscription = () => {
    if (!selectedPlan) return;
    const plan = selectedPlan;
    setProcessingPlan(plan);
    setIsConfirmOpen(false);
    setTimeout(() => {
        setProcessingPlan(null);
        showToast(`تم الاشتراك في باقة ${plan} بنجاح! (تمت المحاكاة)`, 'success');
        window.location.href = '/';
    }, 3000);
  };

  return (
    <div className="space-y-8 py-10 relative">
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="تأكيد الاشتراك"
        message={`هل تود الاشتراك في باقة ${selectedPlan}؟ سيتم تحويلك لبوابة الدفع.`}
        onConfirm={executeSubscription}
        onCancel={() => setIsConfirmOpen(false)}
      />
      {processingPlan && (
          <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
              <Loader2 size={64} className="text-blue-600 animate-spin mb-4" />
              <h2 className="text-2xl font-bold text-slate-800">جاري معالجة الدفع...</h2>
              <p className="text-slate-500">الاشتراك في باقة {processingPlan}</p>
          </div>
      )}

      <div className="text-center max-w-2xl mx-auto">
        {isExpired && (
           <div className="bg-red-100 text-red-700 p-4 rounded-2xl mb-6 flex flex-col items-center border border-red-200 shadow-xl animate-bounce">
              <AlertTriangle size={32} className="mb-2"/>
              <h2 className="text-xl font-black">انتهت الفترة التجريبية</h2>
              <p>نأمل أنك استمتعت باستخدام Titan. يرجى الاشتراك في إحدى الباقات أدناه لاستعادة الوصول الكامل لبياناتك.</p>
           </div>
        )}
        <h1 className="text-4xl font-black text-slate-800 mb-4">اختر الخطة المناسبة لنمو أعمالك</h1>
        <p className="text-slate-500 text-lg">أسعار شفافة، بدون عقود معقدة، وتجربة مجانية لمدة 7 أيام.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        <PlanCard 
          title="الأساسية" 
          price="99 ر.س" 
          features={[
            "نقطة بيع واحدة (POS)",
            "إدارة المخزون (حتى 500 منتج)",
            "تقارير أساسية",
            "مستخدم واحد"
          ]} 
          onSelect={() => handleSelectPlan('الأساسية')}
        />
        <PlanCard 
          title="الاحترافية" 
          price="199 ر.س" 
          recommended={true}
          features={[
            "نقاط بيع غير محدودة",
            "مخزون غير محدود",
            "متجر إلكتروني متكامل",
            "الذكاء الاصطناعي للتسويق",
            "إدارة الموارد البشرية",
            "3 مستخدمين"
          ]} 
          onSelect={() => handleSelectPlan('الاحترافية')}
        />
        <PlanCard 
          title="المؤسسات" 
          price="399 ر.س" 
          features={[
            "كل مميزات الاحترافية",
            "الربط مع الفاتورة الإلكترونية",
            "تطبيق جوال خاص",
            "دعم فني مخصص VIP",
            "مستخدمين غير محدودين"
          ]} 
          onSelect={() => handleSelectPlan('المؤسسات')}
        />
      </div>

      <div className="max-w-3xl mx-auto mt-12 bg-blue-50 border border-blue-200 rounded-2xl p-8 flex items-center gap-6">
        <div className="bg-white p-4 rounded-full shadow-lg text-blue-600">
           <ShieldCheck size={32} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800">ضمان استعادة الأموال</h3>
          <p className="text-slate-600">إذا لم تكن راضياً عن النظام خلال أول 14 يوماً، سنعيد لك المبلغ بالكامل دون أي أسئلة.</p>
        </div>
      </div>
    </div>
  );
};
