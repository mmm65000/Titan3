
import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Employee } from '../types';
import { UserPlus, Calendar, DollarSign, UserCheck, Clock, LogIn, LogOut, X, Save } from 'lucide-react';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useNavigate } from 'react-router-dom';

const AttendanceModal = ({ isOpen, onClose, employees }: { isOpen: boolean; onClose: () => void; employees: Employee[] }) => {
  const { showToast } = useUI();
  const [selectedEmp, setSelectedEmp] = useState('');
  
  if (!isOpen) return null;

  const handleAttendance = (type: 'IN' | 'OUT') => {
    if (!selectedEmp) return;
    
    const entry = {
      id: Date.now().toString(),
      employeeId: selectedEmp,
      type,
      timestamp: Date.now()
    };
    
    db.addAttendance(entry);
    
    const empName = employees.find(e => e.id === selectedEmp)?.name;
    const action = type === 'IN' ? 'تسجيل دخول' : 'تسجيل خروج';
    const time = new Date().toLocaleTimeString('ar-SA');
    
    showToast(`تم ${action} للموظف ${empName} الساعة ${time}`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
             <Clock size={20} className="text-blue-500"/>
             تسجيل الحضور والانصراف
           </h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>

        <div className="space-y-6">
          <div>
             <label className="block text-sm font-bold text-slate-700 mb-2">الموظف</label>
             <select 
               className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none"
               value={selectedEmp}
               onChange={(e) => setSelectedEmp(e.target.value)}
             >
               <option value="">اختر الموظف...</option>
               {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
             </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button 
              variant="success" 
              className="flex-col py-6 gap-2" 
              onClick={() => handleAttendance('IN')}
              disabled={!selectedEmp}
            >
              <LogIn size={24} />
              <span>تسجيل دخول</span>
            </Button>
            <Button 
              variant="danger" 
              className="flex-col py-6 gap-2"
              onClick={() => handleAttendance('OUT')}
              disabled={!selectedEmp}
            >
              <LogOut size={24} />
              <span>تسجيل خروج</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EmployeeModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (e: Employee) => void }) => {
  const [formData, setFormData] = useState({ name: '', role: '', phone: '', salary: 0 });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">إضافة موظف جديد</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave({ ...formData, id: Date.now().toString(), joinDate: Date.now(), status: 'ACTIVE' }); }} className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الاسم الكامل</label>
             <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">المسمى الوظيفي</label>
             <Input required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} placeholder="مثال: كاشير، مدير..." />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">رقم الهاتف</label>
             <Input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الراتب الأساسي</label>
             <Input type="number" required value={formData.salary} onChange={e => setFormData({...formData, salary: Number(e.target.value)})} />
           </div>
           
           <Button type="submit" variant="primary" className="w-full mt-2" icon={<Save size={18}/>}>حفظ الموظف</Button>
        </form>
      </div>
    </div>
  );
}

export const HR = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showAttendance, setShowAttendance] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setEmployees(db.getEmployees());
  }, []);

  const handleSaveEmployee = (emp: Employee) => {
    db.addEmployee(emp);
    setEmployees(db.getEmployees());
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <AttendanceModal 
        isOpen={showAttendance} 
        onClose={() => setShowAttendance(false)} 
        employees={employees} 
      />
      <EmployeeModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)} 
        onSave={handleSaveEmployee} 
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الموارد البشرية</h1>
          <p className="text-slate-500">شؤون الموظفين، الرواتب، والحضور</p>
        </div>
        <div className="flex gap-3">
          <Button variant="glass" icon={<Clock size={18} />} onClick={() => setShowAttendance(true)}>سجل الحضور</Button>
          <Button variant="primary" icon={<UserPlus size={18} />} onClick={() => setShowAddModal(true)}>تسجيل موظف</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map(emp => (
          <Card key={emp.id} className="group hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-4 mb-6">
               <div className="w-16 h-16 rounded-2xl bg-slate-200 overflow-hidden">
                 <img src={`https://ui-avatars.com/api/?name=${emp.name}&background=random`} alt={emp.name} className="w-full h-full object-cover"/>
               </div>
               <div>
                 <h3 className="font-bold text-lg text-slate-800">{emp.name}</h3>
                 <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{emp.role}</span>
               </div>
            </div>
            
            <div className="space-y-3 mb-6">
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500 flex items-center gap-2"><DollarSign size={14}/> الراتب الأساسي</span>
                 <span className="font-bold text-slate-800">{emp.salary} ر.س</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500 flex items-center gap-2"><Calendar size={14}/> تاريخ التعيين</span>
                 <span className="font-bold text-slate-800">{new Date(emp.joinDate).toLocaleDateString('ar-SA')}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-slate-500 flex items-center gap-2"><UserCheck size={14}/> الحالة</span>
                 <span className={`font-bold ${emp.status === 'ACTIVE' ? 'text-green-600' : 'text-red-500'}`}>
                   {emp.status === 'ACTIVE' ? 'على رأس العمل' : 'إجازة'}
                 </span>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="glass" className="text-xs" onClick={() => navigate('/hr/payroll')}>مسير الرواتب</Button>
              <Button variant="glass" className="text-xs" onClick={() => setShowAttendance(true)}>سجل الحضور</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
