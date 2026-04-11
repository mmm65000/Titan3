import React, { useState } from 'react';
import { Card, Button, ConfirmModal } from '../components/GlassUI';
import { CheckCircle, Calendar, AlertTriangle } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

export const Payroll = () => {
  const { showToast } = useUI();
  const employees = db.getEmployees();
  const [isApproved, setIsApproved] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  
  const totalPayroll = employees.reduce((acc, curr) => acc + curr.salary + 500, 0);

  const handleApprove = () => {
    if (isApproved) return;
    setIsConfirmOpen(true);
  };

  const executeApprove = () => {
    db.processPayroll(totalPayroll);
    setIsApproved(true);
    showToast('تم اعتماد الرواتب وتسجيل العملية بنجاح.', 'success');
    setIsConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="اعتماد الرواتب"
        message="هل أنت متأكد من اعتماد الرواتب؟ سيتم إنشاء قيد مصروفات وخصم المبلغ من الخزينة."
        onConfirm={executeApprove}
        onCancel={() => setIsConfirmOpen(false)}
      />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الرواتب والأجور</h1>
          <p className="text-slate-500">مسير رواتب شهر مارس 2024</p>
        </div>
        {!isApproved ? (
           <Button variant="success" icon={<CheckCircle size={18} />} onClick={handleApprove}>اعتماد الرواتب</Button>
        ) : (
           <div className="bg-green-100 text-green-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
             <CheckCircle size={18} />
             تم الاعتماد
           </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-3">
          <table className="w-full text-right">
            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="p-4">الموظف</th>
                <th className="p-4">الراتب الأساسي</th>
                <th className="p-4">بدلات</th>
                <th className="p-4">خصومات</th>
                <th className="p-4">الصافي</th>
                <th className="p-4">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-700">{emp.name}</td>
                  <td className="p-4">{emp.salary}</td>
                  <td className="p-4 text-green-600">+500</td>
                  <td className="p-4 text-red-500">-0</td>
                  <td className="p-4 font-black">{emp.salary + 500} ر.س</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded ${isApproved ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-600'}`}>
                      {isApproved ? 'مدفوع' : 'معلق'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="space-y-6">
          <Card className="bg-blue-600 text-white">
            <h3 className="font-bold text-blue-100 mb-2">إجمالي الرواتب</h3>
            <div className="text-3xl font-black mb-4">
              {totalPayroll.toLocaleString()} ر.س
            </div>
            <div className="text-sm text-blue-200">شامل البدلات والخصومات</div>
          </Card>
          
          <Card>
            <h3 className="font-bold text-slate-800 mb-4">تاريخ الاستحقاق</h3>
            <div className="flex items-center gap-2 text-slate-600 mb-4">
              <Calendar />
              <span>27 مارس 2024</span>
            </div>
            <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-xs text-amber-700 flex items-start gap-2">
               <AlertTriangle size={14} className="mt-0.5 shrink-0"/>
               تأكد من توفر رصيد كافٍ في الحساب البنكي قبل الاعتماد.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};