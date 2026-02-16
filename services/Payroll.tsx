import React from 'react';
import { Card, Button } from '../components/GlassUI';
import { DollarSign, CheckCircle, Calendar } from 'lucide-react';
import { db } from '../services/mockDb';

export const Payroll = () => {
  const employees = db.getEmployees();
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">الرواتب والأجور</h1>
          <p className="text-slate-500">مسير رواتب شهر مارس 2024</p>
        </div>
        <Button variant="success" icon={<CheckCircle size={18} />}>اعتماد الرواتب</Button>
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
                    <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded">معلق</span>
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
              {employees.reduce((acc, curr) => acc + curr.salary + 500, 0).toLocaleString()} ر.س
            </div>
            <div className="text-sm text-blue-200">شامل البدلات والخصومات</div>
          </Card>
          
          <Card>
            <h3 className="font-bold text-slate-800 mb-4">تاريخ الاستحقاق</h3>
            <div className="flex items-center gap-2 text-slate-600 mb-4">
              <Calendar />
              <span>27 مارس 2024</span>
            </div>
            <Button variant="glass" className="w-full">تغيير التاريخ</Button>
          </Card>
        </div>
      </div>
    </div>
  );
};