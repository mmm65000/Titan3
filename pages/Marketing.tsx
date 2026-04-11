import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Sparkles, Send, Calendar, Instagram, Facebook, ArrowLeft, CheckCircle, Package, DollarSign, LayoutTemplate, Link } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Product, Campaign } from '../types';

export const Marketing = () => {
  const { showToast } = useUI();
  const [activeTab, setActiveTab] = useState<'create' | 'social'>('create');
  
  // Wizard State
  const [step, setStep] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [budget, setBudget] = useState(100);
  const [platform, setPlatform] = useState('ALL');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  
  // Social
  const [linked, setLinked] = useState({ fb: false, insta: false });

  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    setProducts(db.getProducts());
  }, []);

  const handleGenerate = () => {
    setIsGenerating(true);
    const prod = products.find(p => p.id === selectedProduct);
    const productName = prod ? prod.name : 'منتجاتنا';
    
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedContent(`
        ✨ إعلان مقترح من Titan AI للمنتج: ${productName}
        
        هل تبحث عن ${productName} بأفضل جودة؟ 🚀
        
        استفد الآن من عروضنا الحصرية لفترة محدودة.
        🔥 السعر: ${prod?.price} ريال فقط!
        
        📍 اطلب الآن عبر متجرنا الإلكتروني: titan.deals/Titan/demo-store
        
        #${productName.replace(/\s/g, '_')} #عروض #TitanDeals
      `);
      setStep(4); // Move to result step
    }, 2000);
  };

  const saveCampaign = (status: 'SCHEDULED' | 'PUBLISHED') => {
    if (!generatedContent) return;
    
    const newCampaign: Campaign = {
        id: Date.now().toString(),
        title: selectedProduct === 'general' ? 'حملة عامة' : `حملة ${products.find(p => p.id === selectedProduct)?.name}`,
        platform: platform as any,
        content: generatedContent,
        status: status,
    };
    db.addCampaign(newCampaign);
    showToast(status === 'PUBLISHED' ? 'تم نشر الحملة بنجاح!' : 'تم جدولة الحملة بنجاح!', 'success');
    resetWizard();
  };

  const resetWizard = () => {
    setStep(1);
    setSelectedProduct('');
    setGeneratedContent(null);
  };

  const handleLink = (p: 'fb' | 'insta') => {
    // Simulate auth
    const win = window.open('', '_blank', 'width=500,height=600');
    if(win) {
        win.document.write(`<h1>Connecting to ${p}...</h1><p>Please wait (Simulation)</p>`);
        setTimeout(() => {
            win.close();
            setLinked(prev => ({...prev, [p]: true}));
            showToast('تم ربط الحساب بنجاح!', 'success');
        }, 1500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex justify-center mb-8">
        <div className="bg-white/50 p-1 rounded-xl flex gap-1 shadow-inner">
          <button 
            onClick={() => setActiveTab('create')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'create' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            إنشاء حملة (AI)
          </button>
          <button 
             onClick={() => setActiveTab('social')}
             className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'social' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            ربط التواصل الاجتماعي
          </button>
        </div>
      </div>

      {activeTab === 'create' ? (
        <>
          <div className="text-center mb-6">
            <h1 className="text-3xl font-black text-slate-800 mb-2 flex items-center justify-center gap-2">
              <Sparkles className="text-purple-500" />
              استوديو التسويق الذكي
            </h1>
            <p className="text-slate-500">أنشئ حملات إعلانية احترافية في ثوانٍ عبر 4 خطوات</p>
          </div>

          {/* Wizard Steps Indicator */}
          <div className="flex justify-between items-center mb-8 px-10 relative">
             <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 rounded-full"></div>
             <div className={`absolute top-1/2 left-0 h-1 bg-purple-500 -z-10 rounded-full transition-all duration-500`} style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
             
             {[1, 2, 3, 4].map(s => (
               <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${step >= s ? 'bg-purple-600 text-white shadow-lg scale-110' : 'bg-slate-200 text-slate-500'}`}>
                 {step > s ? <CheckCircle size={18} /> : s}
               </div>
             ))}
          </div>

          <Card className="min-h-[400px] flex flex-col justify-between">
            {/* Step 1: Product Selection */}
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-300">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><Package className="text-purple-500"/> اختر المنتج للترويج</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => setSelectedProduct(p.id)}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all ${selectedProduct === p.id ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200' : 'border-slate-200 hover:border-purple-300'}`}
                    >
                      <div className="font-bold text-slate-800">{p.name}</div>
                      <div className="text-sm text-slate-500">{p.price} ر.س</div>
                    </div>
                  ))}
                  <div 
                      onClick={() => setSelectedProduct('general')}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center justify-center font-bold text-slate-600 ${selectedProduct === 'general' ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200' : 'border-slate-200 hover:border-purple-300'}`}
                    >
                      إعلان عام للمتجر
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Budget */}
            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-300">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><DollarSign className="text-green-500"/> حدد الميزانية اليومية</h3>
                <div className="space-y-6">
                   <div className="flex gap-4">
                     {[50, 100, 200, 500].map(amt => (
                       <button 
                         key={amt}
                         onClick={() => setBudget(amt)}
                         className={`px-6 py-3 rounded-xl font-bold border transition-all ${budget === amt ? 'bg-green-600 text-white border-green-600 shadow-lg' : 'bg-white text-slate-600 border-slate-200 hover:border-green-400'}`}
                       >
                         {amt} ر.س
                       </button>
                     ))}
                   </div>
                   <div>
                     <label className="block text-sm font-bold text-slate-700 mb-2">أو أدخل مبلغ مخصص</label>
                     <Input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
                   </div>
                </div>
              </div>
            )}

            {/* Step 3: Platform & AI Generation */}
            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-300">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><LayoutTemplate className="text-blue-500"/> منصة النشر</h3>
                <div className="grid grid-cols-3 gap-4 mb-6">
                   {['ALL', 'FACEBOOK', 'INSTAGRAM'].map(plt => (
                     <button
                       key={plt}
                       onClick={() => setPlatform(plt)}
                       className={`p-4 rounded-xl border font-bold text-sm transition-all ${platform === plt ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}`}
                     >
                       {plt === 'ALL' ? 'جميع المنصات' : plt}
                     </button>
                   ))}
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-4">
                   <p className="text-sm text-slate-600 mb-2">سيقوم الذكاء الاصطناعي بتحليل المنتج والمنافسين لكتابة أفضل نص إعلاني.</p>
                </div>
              </div>
            )}

            {/* Step 4: Result */}
            {step === 4 && generatedContent && (
               <div className="animate-in fade-in zoom-in duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-purple-800">✨ النتيجة المقترحة</h3>
                    <div className="flex gap-2">
                        <Button variant="glass" className="text-xs py-1 px-3" onClick={() => {
                          navigator.clipboard.writeText(generatedContent);
                          showToast('تم نسخ النص إلى الحافظة', 'info');
                        }}>نسخ النص</Button>
                        <Button variant="glass" className="text-xs py-1 px-3" onClick={() => showToast('سيتم توليد صورة باستخدام DALL-E (محاكاة)', 'info')}>توليد صورة</Button>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-xl text-slate-700 whitespace-pre-wrap leading-relaxed border border-slate-200 shadow-inner mb-6">
                    {generatedContent}
                  </div>
               </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-4 border-t border-slate-100">
              {step > 1 ? (
                 <Button variant="glass" onClick={() => step === 4 ? resetWizard() : setStep(step - 1)}>
                    {step === 4 ? 'بدء حملة جديدة' : 'السابق'}
                 </Button>
              ) : <div></div>}

              {step < 3 && (
                <Button variant="primary" onClick={() => setStep(step + 1)} disabled={step === 1 && !selectedProduct}>
                  التالي
                </Button>
              )}
              
              {step === 3 && (
                <Button 
                   onClick={handleGenerate} 
                   disabled={isGenerating}
                   className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white"
                >
                  {isGenerating ? 'جاري التحليل والكتابة...' : 'توليد المحتوى (AI)'}
                </Button>
              )}

              {step === 4 && (
                 <div className="flex gap-3">
                    <Button variant="glass" icon={<Calendar size={18}/>} onClick={() => saveCampaign('SCHEDULED')}>جدولة</Button>
                    <Button variant="primary" icon={<Send size={18}/>} onClick={() => saveCampaign('PUBLISHED')}>نشر الآن</Button>
                 </div>
              )}
            </div>
          </Card>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <Card className="flex flex-col items-center text-center p-8 gap-4 border-2 border-transparent hover:border-pink-500 transition-colors">
              <div className="w-16 h-16 bg-gradient-to-tr from-yellow-400 to-pink-600 text-white rounded-2xl flex items-center justify-center">
                <Instagram size={32} />
              </div>
              <h3 className="text-xl font-bold">Instagram</h3>
              <p className="text-slate-500 text-sm">ربط حساب المتجر لنشر القصص والمنشورات تلقائياً</p>
              <Button variant={linked.insta ? "success" : "glass"} className="w-full" onClick={() => handleLink('insta')}>
                {linked.insta ? 'متصل' : 'ربط الحساب'}
              </Button>
           </Card>

           <Card className="flex flex-col items-center text-center p-8 gap-4 border-2 border-transparent hover:border-blue-600 transition-colors">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center">
                <Facebook size={32} />
              </div>
              <h3 className="text-xl font-bold">Facebook</h3>
              <p className="text-slate-500 text-sm">إدارة صفحة المتجر والرد على التعليقات</p>
              <Button variant={linked.fb ? "success" : "glass"} className="w-full" onClick={() => handleLink('fb')}>
                {linked.fb ? 'متصل' : 'ربط الحساب'}
              </Button>
           </Card>
        </div>
      )}
    </div>
  );
};