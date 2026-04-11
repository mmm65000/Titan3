
import React, { useEffect, useState } from 'react';
import { Card, Button } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { DashboardStats, InternalMessage } from '../types';
import { TrendingUp, ShoppingBag, AlertTriangle, DollarSign, ArrowUpRight, CheckSquare, MessageSquare, Clock, MoreHorizontal, Plus } from 'lucide-react';
import { CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, subtext, icon: Icon, gradient }: any) => {
  const { showToast } = useUI();
  return (
    <Card className="relative overflow-hidden group border-white/50" noPadding variant="glass">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-80 transition-all duration-500 group-hover:opacity-90 group-hover:scale-105`}></div>
      
      {/* Glass Overlay Pattern */}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
      
      <div className="relative z-10 p-6 text-white">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
            <Icon size={24} className="text-white" />
          </div>
          <button className="text-white/60 hover:text-white" onClick={() => showToast(title)}><MoreHorizontal size={20}/></button>
        </div>
        
        <h3 className="text-3xl font-black mb-1 tracking-tight drop-shadow-md">{value}</h3>
        <p className="text-blue-50 font-medium text-sm opacity-90">{title}</p>
        
        <div className="mt-4 flex items-center gap-2 text-sm bg-black/10 w-fit px-3 py-1 rounded-full backdrop-blur-md border border-white/10 shadow-sm">
          <ArrowUpRight size={14} className="text-emerald-300" />
          <span className="font-bold">{subtext}</span>
        </div>
      </div>
    </Card>
  );
};

export const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [messages, setMessages] = useState<InternalMessage[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const data = db.getStats();
    setStats(data);
    setMessages(db.getMessages() || []);
    setTasks(db.getTasks() || []);
  }, []);

  const handleExport = () => {
    if (!stats) return;
    const csvContent = `data:text/csv;charset=utf-8,\uFEFF` +
        `المقياس,القيمة\n` +
        `مبيعات اليوم,${stats.dailySales}\n` +
        `صافي الربح,${stats.netProfit}\n` +
        `الموظفين النشطين,${stats.activeEmployees}\n` +
        `تنبيهات المخزون,${stats.lowStockCount}`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "daily_stats.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if(task) {
      task.completed = !task.completed;
      db.updateTask(task);
      setTasks([...db.getTasks()]); // refresh
    }
  };

  const chartData = [
    { name: 'السبت', sales: 4000 },
    { name: 'الأحد', sales: 3000 },
    { name: 'الاثنين', sales: 2000 },
    { name: 'الثلاثاء', sales: 2780 },
    { name: 'الأربعاء', sales: 1890 },
    { name: 'الخميس', sales: 2390 },
    { name: 'الجمعة', sales: 3490 },
  ];

  if (!stats) return <div className="min-h-screen flex items-center justify-center text-slate-500">جاري تحميل البيانات...</div>;

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">نظرة عامة</h1>
          <p className="text-slate-500 mt-1 font-medium">مرحباً بك في تايتن، هنا ملخص أداء مؤسستك اليوم.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="glass" onClick={handleExport}>تصدير</Button>
          <Button variant="primary" className="shadow-xl shadow-blue-500/20" onClick={() => navigate('/reports')}>إصدار تقرير شامل</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="مبيعات اليوم" 
          value={`${stats.dailySales} ر.س`} 
          subtext="إيرادات مباشرة" 
          icon={DollarSign} 
          gradient="from-blue-500 to-indigo-600" 
        />
        <StatCard 
          title="صافي الربح" 
          value={`${stats.netProfit} ر.س`} 
          subtext="بعد خصم المصاريف" 
          icon={TrendingUp} 
          gradient="from-emerald-500 to-teal-600" 
        />
        <StatCard 
          title="الموظفين النشطين" 
          value={stats.activeEmployees} 
          subtext="على رأس العمل" 
          icon={CheckSquare} 
          gradient="from-violet-500 to-purple-600" 
        />
        <StatCard 
          title="تنبيهات المخزون" 
          value={stats.lowStockCount} 
          subtext="إجراء مطلوب فوراً" 
          icon={AlertTriangle} 
          gradient="from-rose-500 to-pink-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 min-h-[400px]">
          <div className="flex justify-between items-center mb-8">
            <div>
               <h3 className="text-xl font-bold text-slate-800">تحليل الأداء المالي</h3>
               <p className="text-xs text-slate-400 font-bold">مقارنة بالأسبوع الماضي</p>
            </div>
            <select className="glass-input !w-auto !py-2 !px-4 text-sm font-bold bg-white/50 border-none">
              <option>آخر 7 أيام</option>
              <option>هذا الشهر</option>
            </select>
          </div>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  tick={{fill: '#64748b', fontSize: 12}} 
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  tick={{fill: '#64748b', fontSize: 12}} 
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px', 
                    border: '1px solid rgba(255,255,255,0.5)', 
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' 
                  }}
                  itemStyle={{ color: '#1e293b', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#3b82f6" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
          {/* Internal Messages Widget */}
          <Card className="max-h-[300px] overflow-y-auto custom-scrollbar">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg"><MessageSquare size={16}/></div>
              الرسائل والتعاميم
            </h3>
            <div className="space-y-3">
              {messages.length === 0 && <p className="text-center text-slate-400 text-sm py-4">لا توجد رسائل جديدة</p>}
              {messages.map(msg => (
                <div key={msg.id} className={`p-4 rounded-2xl border transition-all hover:scale-[1.02] ${msg.isUrgent ? 'bg-red-50/50 border-red-100 shadow-sm' : 'bg-white/50 border-white/60 shadow-sm'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold">
                        {msg.from.charAt(0)}
                      </div>
                      <span className="font-bold text-xs text-slate-700">{msg.from}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 bg-white px-2 py-0.5 rounded-full border border-slate-100">منذ ساعة</span>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{msg.content}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Daily Tasks Widget */}
          <Card>
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg"><Clock size={16}/></div>
              مهام اليوم
            </h3>
            <div className="space-y-3">
               {tasks.slice(0, 3).map((task, i) => (
                 <div key={task.id} className="flex items-center gap-3 p-3 hover:bg-white/60 rounded-xl cursor-pointer transition-colors group" onClick={() => toggleTask(task.id)}>
                   <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-blue-500 border-blue-500' : 'border-slate-300 group-hover:border-blue-400'}`}>
                      {task.completed && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                   </div>
                   <span className={`text-sm font-bold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{task.text}</span>
                 </div>
               ))}
               {tasks.length === 0 && (
                 <div className="text-center text-slate-400 py-4">
                    <p className="text-sm">لا توجد مهام نشطة</p>
                    <Button variant="glass" size="sm" className="mt-2" onClick={() => navigate('/tasks')} icon={<Plus size={14}/>}>إضافة مهمة</Button>
                 </div>
               )}
               {tasks.length > 0 && (
                 <Button variant="glass" size="sm" className="w-full mt-2" onClick={() => navigate('/tasks')}>عرض الكل</Button>
               )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
