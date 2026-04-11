
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useUI } from '../contexts/UIContext';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate, Link } from 'react-router-dom';
import { Input, Button, Card } from '../components/GlassUI';
import { motion } from 'framer-motion';

export const Login = () => {
  const { showToast } = useUI();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/');
    } else {
      showToast('بيانات الدخول غير صحيحة (جرب admin / password)', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#eef2f6]">
      {/* Animated Background Blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[1000px] h-[1000px] bg-purple-400/30 rounded-full blur-[120px] animate-pulse mix-blend-multiply" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-400/30 rounded-full blur-[120px] animate-pulse delay-1000 mix-blend-multiply" />
      <div className="absolute top-[20%] right-[20%] w-[400px] h-[400px] bg-pink-400/30 rounded-full blur-[100px] mix-blend-multiply" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md p-6 relative z-10"
      >
        <Card className="!p-10 !bg-white/40 border border-white/60 shadow-[0_20px_50px_rgba(0,0,0,0.1)] backdrop-blur-3xl rounded-[3rem]">
          <div className="text-center mb-10">
             <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl mx-auto flex items-center justify-center text-white font-black text-5xl shadow-2xl shadow-blue-500/30 mb-8 transform rotate-6 hover:rotate-12 transition-transform duration-500 cursor-pointer group relative overflow-hidden">
               <span className="relative z-10">T</span>
               <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
               <div className="absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
             </div>
             <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2 drop-shadow-sm">TITAN ERP</h1>
             <p className="text-slate-500 font-medium">تسجيل الدخول للنظام</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 mr-1">اسم المستخدم</label>
              <Input 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                placeholder="admin"
                className="!bg-white/50 !shadow-[inset_2px_2px_5px_rgba(0,0,0,0.05)]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 mr-1">كلمة المرور</label>
              <Input 
                type="password"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="password"
                className="!bg-white/50 !shadow-[inset_2px_2px_5px_rgba(0,0,0,0.05)]"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full py-4 text-lg rounded-2xl mt-6 shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1"
            >
              دخول آمن
            </Button>
            
            <div className="mt-4 text-center space-y-2">
              <Link to="/register" className="block text-sm font-bold text-purple-600 hover:underline">
                ليس لديك حساب؟ أنشئ متجرك مجاناً
              </Link>
              
              <p className="text-xs font-bold text-slate-400 mt-4 bg-white/30 p-2 rounded-lg inline-block">
                بيانات تجريبية (للزوار): admin / password
              </p>
            </div>
          </form>
        </Card>
        
        <p className="text-center text-slate-400 text-xs mt-8 font-medium">
          © 2024 Titan ERP Systems. Protected by reCAPTCHA.
        </p>
      </motion.div>
    </div>
  );
};
