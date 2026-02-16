import React from 'react';
import { Card } from '../components/GlassUI';
import { Shield, Lock, Activity, Users } from 'lucide-react';

export const Governance = () => {
  const logs = [
    { id: 1, user: 'admin', action: 'تسجيل دخول', time: '10:00 AM', ip: '192.168.1.5' },
    { id: 2, user: 'cashier', action: 'إصدار فاتورة #5050', time: '10:15 AM', ip: '192.168.1.10' },
    { id: 3, user: 'admin', action: 'تعديل منتج (ايفون 15)', time: '11:30 AM', ip: '192.168.1.5' },
    { id: 4, user: 'hr', action: 'إضافة موظف جديد', time: '12:00 PM', ip: '192.168.1.12' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الحوكمة والصلاحيات</h1>
          <p className="text-slate-500">سجل النشاطات وإدارة أدوار المستخدمين</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Activity className="text-blue-500" />
              سجل النشاطات (Audit Log)
            </h3>
            <div className="space-y-0">
               {logs.map((log, idx) => (
                 <div key={log.id} className={`flex items-center justify-between p-4 ${idx !== logs.length-1 ? 'border-b border-slate-100' : ''}`}>
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                         {log.user.charAt(0).toUpperCase()}
                       </div>
                       <div>
                         <p className="text-sm font-bold text-slate-700">{log.action}</p>
                         <p className="text-xs text-slate-400">بواسطة {log.user} • {log.ip}</p>
                       </div>
                    </div>
                    <div className="text-xs font-mono text-slate-500 bg-slate-50 px-2 py-1 rounded">
                      {log.time}
                    </div>
                 </div>
               ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
           <Card>
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
               <Shield className="text-purple-500" />
               الأدوار النشطة
             </h3>
             <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-slate-500" />
                    <span className="font-bold text-sm">Admin</span>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">وصول كامل</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-slate-500" />
                    <span className="font-bold text-sm">Cashier</span>
                  </div>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">بيع فقط</span>
                </div>
             </div>
           </Card>
        </div>
      </div>
    </div>
  );
};