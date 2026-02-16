import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { StickyNote, User, Plus, Search, Calendar, Save } from 'lucide-react';

export const CustomerNotes = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    setCustomers(db.getCustomers());
  }, []);

  useEffect(() => {
    if (selectedCustomerId) {
      setNotes(db.getCustomerNotes(selectedCustomerId).reverse());
    } else {
      setNotes(db.getCustomerNotes('').reverse());
    }
  }, [selectedCustomerId]);

  const handleAddNote = () => {
    if (!newNote || !selectedCustomerId) return;
    const note = {
      id: Date.now().toString(),
      customerId: selectedCustomerId,
      content: newNote,
      date: Date.now(),
      author: 'Admin'
    };
    db.addCustomerNote(note);
    setNotes([note, ...notes]);
    setNewNote('');
  };

  const getCustomerName = (id: string) => {
    const c = customers.find(x => x.id === id);
    return c ? c.name : 'عميل غير معروف';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">ملاحظات العملاء</h1>
          <p className="text-slate-500">سجل التفاعلات والملاحظات الهامة</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-200px)]">
        {/* Sidebar Customers List */}
        <Card className="w-full md:w-80 flex flex-col p-0 overflow-hidden shrink-0">
           <div className="p-4 border-b border-slate-100 bg-slate-50">
              <div className="relative">
                 <Input placeholder="بحث عن عميل..." className="pl-10 h-10 text-sm" />
                 <Search size={16} className="absolute left-3 top-3 text-slate-400" />
              </div>
           </div>
           <div className="flex-1 overflow-y-auto">
              <div 
                 onClick={() => setSelectedCustomerId('')}
                 className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-blue-50 transition-colors ${selectedCustomerId === '' ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
              >
                 <span className="font-bold text-sm">الكل</span>
              </div>
              {customers.map(c => (
                <div 
                   key={c.id} 
                   onClick={() => setSelectedCustomerId(c.id)}
                   className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-blue-50 transition-colors ${selectedCustomerId === c.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
                >
                   <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-700">{c.name}</p>
                        <p className="text-[10px] text-slate-400">{c.phone}</p>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </Card>

        {/* Notes Area */}
        <div className="flex-1 flex flex-col gap-6">
           {selectedCustomerId && (
             <Card className="shrink-0">
                <div className="flex gap-4">
                   <Input 
                     value={newNote} 
                     onChange={e => setNewNote(e.target.value)} 
                     placeholder="اكتب ملاحظة جديدة..." 
                     className="flex-1"
                   />
                   <Button variant="primary" onClick={handleAddNote} icon={<Plus size={18}/>}>إضافة</Button>
                </div>
             </Card>
           )}

           <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-2">
              {notes.length === 0 && (
                <div className="text-center py-20 text-slate-400">
                   <StickyNote size={48} className="mx-auto mb-2 opacity-20" />
                   <p>لا توجد ملاحظات مسجلة</p>
                </div>
              )}
              {notes.map(note => (
                <Card key={note.id} className="relative group">
                   <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                         <User size={16} className="text-blue-500" />
                         <span className="font-bold text-sm text-slate-700">{getCustomerName(note.customerId)}</span>
                         <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{note.author}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                         <Calendar size={12} />
                         {new Date(note.date).toLocaleDateString('ar-SA')}
                      </div>
                   </div>
                   <p className="text-slate-600 leading-relaxed text-sm">{note.content}</p>
                </Card>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};