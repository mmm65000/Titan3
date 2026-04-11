
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useUI } from '../contexts/UIContext';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate, Link } from 'react-router-dom';
import { Input, Button, Card } from '../components/GlassUI';
import { motion } from 'framer-motion';
import { Store, User, Mail, Lock } from 'lucide-react';

export const Register = () => {
  const { showToast } = useUI();
  const [formData, setFormData] = useState({ storeName: '', ownerName: '', email: '', password: '' });
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.storeName || !formData.email || !formData.password) {
      showToast('الرجاء تعبئة جميع الحقول المطلوبة', 'error');
      return;
    }

    const success = await register(formData.storeName, formData.ownerName, formData.email, formData.password);
    if (success) {
      navigate('/');
    } else {
      showToast('حدث خطأ أثناء إنشاء الحساب', 'error');
    }
  };

  const slug = formData.storeName.toLowerCase().replace(/[^a-z0-9]/g, '-');

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#eef2f6]">
      {/* Animated Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-green-400/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-400/20 rounded-full blur-[100px] animate-pulse delay-1000" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-lg p-6 relative z-10"
      >
        <Card className="!p-10 !bg-white/40 border-white/60 shadow-[0_20px_50px_rgba(0,0,0,0.1)] backdrop-blur-2xl">
          <div className="text-center mb-8">
             <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">إنشاء حساب جديد</h1>
             <p className="text-slate-500 font-medium">ابدأ فترتك التجريبية المجانية لمدة 7 أيام</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 mr-1">اسم المتجر / المؤسسة</label>
              <div className="relative">
                <Input 
                  value={formData.storeName} 
                  onChange={e => setFormData({...formData, storeName: e.target.value})} 
                  placeholder="مثال: متجر السعادة"
                  className="pl-10"
                />
                <Store className="absolute left-3 top-3.5 text-slate-400" size={18} />
              </div>
              {slug && (
                <p className="text-xs text-blue-600 bg-blue-50 p-2 rounded-lg dir-ltr text-left">
                  Your store link: <strong>titan.deals/Titan/{slug}</strong>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 mr-1">اسم المالك</label>
              <div className="relative">
                <Input 
                  value={formData.ownerName} 
                  onChange={e => setFormData({...formData, ownerName: e.target.value})} 
                  placeholder="الاسم الكامل"
                  className="pl-10"
                />
                <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 mr-1">البريد الإلكتروني (اسم المستخدم)</label>
              <div className="relative">
                <Input 
                  type="email"
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                  placeholder="name@example.com"
                  className="pl-10"
                />
                <Mail className="absolute left-3 top-3.5 text-slate-400" size={18} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 mr-1">كلمة المرور</label>
              <div className="relative">
                <Input 
                  type="password"
                  value={formData.password} 
                  onChange={e => setFormData({...formData, password: e.target.value})} 
                  placeholder="******"
                  className="pl-10"
                />
                <Lock className="absolute left-3 top-3.5 text-slate-400" size={18} />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full py-4 text-lg rounded-2xl mt-6 shadow-green-500/30 hover:shadow-green-500/50 hover:-translate-y-1 bg-gradient-to-r from-emerald-500 to-teal-600 border-none"
            >
              إنشاء المتجر وبدء التجربة
            </Button>
            
            <div className="mt-6 text-center">
              <Link to="/login" className="text-sm font-bold text-blue-600 hover:underline">
                لديك حساب بالفعل؟ تسجيل الدخول
              </Link>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
};
