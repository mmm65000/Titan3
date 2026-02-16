import React from 'react';
import { Card } from '../components/GlassUI';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from 'recharts';
import { TrendingUp, MousePointer, Users, DollarSign } from 'lucide-react';

export const MarketingAnalytics = () => {
  const data = [
    { day: 'السبت', clicks: 400, conversions: 24, cost: 200 },
    { day: 'الأحد', clicks: 300, conversions: 18, cost: 150 },
    { day: 'الاثنين', clicks: 550, conversions: 35, cost: 280 },
    { day: 'الثلاثاء', clicks: 450, conversions: 28, cost: 220 },
    { day: 'الأربعاء', clicks: 600, conversions: 40, cost: 300 },
    { day: 'الخميس', clicks: 800, conversions: 65, cost: 400 },
    { day: 'الجمعة', clicks: 700, conversions: 50, cost: 350 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-800">تحليل الحملات الإعلانية</h1>
        <p className="text-slate-500">أداء حملات التسويق الإلكتروني عبر المنصات</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <Card>
            <div className="flex gap-3 items-center mb-2">
               <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><MousePointer size={20}/></div>
               <span className="text-slate-500 font-bold text-sm">النقرات (Clicks)</span>
            </div>
            <h2 className="text-3xl font-black text-slate-800">3,800</h2>
            <p className="text-green-500 text-xs font-bold mt-1">+12% هذا الأسبوع</p>
         </Card>
         <Card>
            <div className="flex gap-3 items-center mb-2">
               <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Users size={20}/></div>
               <span className="text-slate-500 font-bold text-sm">الوصول (Reach)</span>
            </div>
            <h2 className="text-3xl font-black text-slate-800">45,200</h2>
            <p className="text-green-500 text-xs font-bold mt-1">+5% هذا الأسبوع</p>
         </Card>
         <Card>
            <div className="flex gap-3 items-center mb-2">
               <div className="p-2 bg-green-100 text-green-600 rounded-lg"><TrendingUp size={20}/></div>
               <span className="text-slate-500 font-bold text-sm">التحويلات (Sales)</span>
            </div>
            <h2 className="text-3xl font-black text-slate-800">260</h2>
            <p className="text-red-500 text-xs font-bold mt-1">-2% هذا الأسبوع</p>
         </Card>
         <Card>
            <div className="flex gap-3 items-center mb-2">
               <div className="p-2 bg-red-100 text-red-600 rounded-lg"><DollarSign size={20}/></div>
               <span className="text-slate-500 font-bold text-sm">التكلفة (Cost)</span>
            </div>
            <h2 className="text-3xl font-black text-slate-800">1,900</h2>
            <p className="text-slate-400 text-xs mt-1">متوسط النقرة: 0.5 ريال</p>
         </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card className="h-[400px]">
            <h3 className="font-bold text-slate-800 mb-6">المبيعات مقابل التكلفة</h3>
            <ResponsiveContainer width="100%" height="90%">
               <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="cost" name="التكلفة" fill="#ef4444" radius={[4,4,0,0]} />
                  <Bar dataKey="conversions" name="المبيعات" fill="#10b981" radius={[4,4,0,0]} />
               </BarChart>
            </ResponsiveContainer>
         </Card>

         <Card className="h-[400px]">
            <h3 className="font-bold text-slate-800 mb-6">أداء النقرات اليومي</h3>
            <ResponsiveContainer width="100%" height="90%">
               <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="clicks" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} />
               </LineChart>
            </ResponsiveContainer>
         </Card>
      </div>
    </div>
  );
};