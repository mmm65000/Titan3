
import React, { useState, useEffect } from 'react';
import { Card, Button } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { AppNotification } from '../types';
import { Bell, CheckCircle, AlertTriangle, Info, XCircle, Check } from 'lucide-react';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate } from 'react-router-dom';

export const Notifications = () => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setNotifications(db.getNotifications());
  }, []);

  const handleMarkRead = () => {
    db.markNotificationsRead();
    setNotifications(db.getNotifications());
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'WARNING': return <AlertTriangle className="text-amber-500" />;
      case 'SUCCESS': return <CheckCircle className="text-green-500" />;
      case 'ERROR': return <XCircle className="text-red-500" />;
      default: return <Info className="text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">التنبيهات</h1>
          <p className="text-slate-500">متابعة الإشعارات وتنبيهات النظام</p>
        </div>
        <Button variant="glass" icon={<Check size={18} />} onClick={handleMarkRead}>
          تحديد الكل كمقروء
        </Button>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 && (
           <div className="text-center py-20 text-slate-400">
             <Bell size={48} className="mx-auto mb-4 opacity-20"/>
             <p>لا توجد تنبيهات جديدة</p>
           </div>
        )}
        {notifications.map(note => (
          <Card 
            key={note.id} 
            className={`transition-colors cursor-pointer border-l-4 ${!note.read ? 'bg-white border-blue-500 shadow-md' : 'bg-slate-50 border-slate-200 opacity-70'}`}
            onClick={() => note.link && navigate(note.link)}
          >
            <div className="flex gap-4 items-start">
               <div className="p-3 bg-slate-100 rounded-full mt-1">
                 {getIcon(note.type)}
               </div>
               <div className="flex-1">
                 <div className="flex justify-between items-center mb-1">
                    <h3 className={`font-bold ${!note.read ? 'text-slate-900' : 'text-slate-600'}`}>{note.title}</h3>
                    <span className="text-xs text-slate-400">{new Date(note.date).toLocaleString('ar-SA')}</span>
                 </div>
                 <p className="text-sm text-slate-600">{note.message}</p>
               </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
