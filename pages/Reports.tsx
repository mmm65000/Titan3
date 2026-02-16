import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { Sale } from '../types';
import { FileText, Download, Filter, Calendar, BarChart as BarChartIcon, PieChart as PieChartIcon, TrendingUp, User, Tag } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend, AreaChart, Area, CartesianGrid } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

export const Reports = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [reportType, setReportType] = useState<'GENERAL' | 'CATEGORY' | 'USER'>('GENERAL');

  useEffect(() => {
    const allSales = db.getSales();
    setSales(allSales);
    
    // Default to last 30 days
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    setDateRange({
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    });
  }, []);

  // --- Filtering Logic ---
  const filteredSales = useMemo(() => {
    return sales.filter(s => {
      const saleDate = new Date(s.date);
      const start = dateRange.start ? new Date(dateRange.start) : new Date(0);
      const end = dateRange.end ? new Date(dateRange.end) : new Date();
      end.setHours(23, 59, 59);
      return saleDate >= start && saleDate <= end;
    });
  }, [sales, dateRange]);

  // --- Aggregations ---
  
  // 1. Sales over time (for General)
  const salesOverTime = useMemo(() => {
    const data: Record<string, number> = {};
    filteredSales.forEach(s => {
      const dateKey = new Date(s.date).toLocaleDateString('en-CA'); // YYYY-MM-DD
      data[dateKey] = (data[dateKey] || 0) + s.total;
    });
    return Object.entries(data)
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredSales]);

  // 2. Sales by Category
  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {};
    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        stats[item.category] = (stats[item.category] || 0) + (item.price * item.quantity);
      });
    });
    return Object.entries(stats)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredSales]);

  // 3. Sales by User
  const userStats = useMemo(() => {
    const users: Record<string, { total: number, count: number }> = {};
    const employees = db.getEmployees();
    
    filteredSales.forEach(sale => {
       // Mock mapping based on ID since mockDb might use IDs '1', '2' etc.
       // In a real app we would join with the User table.
       let name = 'غير معروف';
       if (sale.cashierId === '1' || sale.cashierId === 'admin') name = 'المدير العام';
       else if (sale.cashierId === '2' || sale.cashierId === 'cashier') name = 'فهد الكاشير';
       else if (sale.cashierId === 'current-user-id') name = 'المستخدم الحالي';
       else {
         const emp = employees.find(e => e.id === sale.cashierId);
         name = emp ? emp.name : `Cashier ${sale.cashierId}`;
       }

       if (!users[name]) users[name] = { total: 0, count: 0 };
       users[name].total += sale.total;
       users[name].count += 1;
    });
    return Object.entries(users)
      .map(([name, stats]) => ({ name, value: stats.total, count: stats.count }))
      .sort((a, b) => b.value - a.value);
  }, [filteredSales]);

  const totalSales = filteredSales.reduce((acc, s) => acc + s.total, 0);

  // --- Export Functions ---
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.addFont("Cairo-Regular.ttf", "Cairo", "normal");
    doc.setFont("Cairo");
    
    let title = "تقرير المبيعات";
    let head: string[][] = [];
    let body: (string | number)[][] = [];

    if (reportType === 'GENERAL') {
      title = `تقرير المبيعات الشامل (${dateRange.start} - ${dateRange.end})`;
      head = [['المبلغ', 'الضريبة', 'طريقة الدفع', 'التاريخ', 'رقم الفاتورة']];
      body = filteredSales.map(s => [
        s.total.toFixed(2), 
        s.tax.toFixed(2), 
        s.paymentMethod === 'CASH' ? 'نقدي' : 'بطاقة',
        new Date(s.date).toLocaleDateString('ar-SA'), 
        s.id
      ]);
    } else if (reportType === 'CATEGORY') {
      title = `تقرير المبيعات حسب التصنيف (${dateRange.start} - ${dateRange.end})`;
      head = [['إجمالي المبيعات', 'التصنيف']];
      body = categoryStats.map(c => [c.value.toFixed(2), c.name]);
    } else {
       title = `تقرير أداء الموظفين (${dateRange.start} - ${dateRange.end})`;
       head = [['عدد العمليات', 'إجمالي المبيعات', 'الموظف']];
       body = userStats.map(u => [u.count, u.value.toFixed(2), u.name]);
    }

    doc.text(title, 105, 15, { align: "center" });
    
    // Explicitly cast doc to any to bypass strict type check for autoTable plugin
    (doc as any).autoTable({
      head: head,
      body: body,
      startY: 25,
      styles: { font: "Cairo", halign: 'right' },
      headStyles: { fillColor: [59, 130, 246] }
    });
    
    // Add Summary Footer
    const finalY = (doc as any).lastAutoTable?.finalY || 30;
    doc.text(`الإجمالي: ${totalSales.toFixed(2)} ر.س`, 14, finalY + 10);
    doc.text(`عدد العمليات: ${filteredSales.length}`, 14, finalY + 18);

    doc.save(`titan-report-${reportType.toLowerCase()}.pdf`);
  };

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Add BOM for Excel Arabic support
    
    if (reportType === 'GENERAL') {
       csvContent += "رقم الفاتورة,التاريخ,طريقة الدفع,الضريبة,الإجمالي\n";
       filteredSales.forEach(s => {
         csvContent += `${s.id},${new Date(s.date).toLocaleDateString()},${s.paymentMethod},${s.tax},${s.total}\n`;
       });
    } else if (reportType === 'CATEGORY') {
       csvContent += "التصنيف,إجمالي المبيعات\n";
       categoryStats.forEach(c => {
         csvContent += `${c.name},${c.value}\n`;
       });
    } else {
       csvContent += "الموظف,عدد العمليات,إجمالي المبيعات\n";
       userStats.forEach(u => {
         csvContent += `${u.name},${u.count},${u.value}\n`;
       });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `titan_report_${reportType.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800">التقارير المتقدمة</h1>
          <p className="text-slate-500">تحليل البيانات واتخاذ القرارات</p>
        </div>
        <div className="flex gap-3">
          <Button variant="glass" onClick={handleExportCSV} icon={<FileText size={18} />}>تصدير CSV</Button>
          <Button variant="primary" onClick={handleExportPDF} icon={<Download size={18} />}>تصدير PDF</Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-end gap-4">
           <div className="flex-1 min-w-[200px]">
             <label className="block text-sm font-bold text-slate-700 mb-1">من تاريخ</label>
             <Input 
               type="date" 
               value={dateRange.start}
               onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
             />
           </div>
           <div className="flex-1 min-w-[200px]">
             <label className="block text-sm font-bold text-slate-700 mb-1">إلى تاريخ</label>
             <Input 
               type="date" 
               value={dateRange.end}
               onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
             />
           </div>
           <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setReportType('GENERAL')} 
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${reportType === 'GENERAL' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <div className="flex items-center gap-2"><TrendingUp size={16}/> عام</div>
              </button>
              <button 
                onClick={() => setReportType('CATEGORY')} 
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${reportType === 'CATEGORY' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <div className="flex items-center gap-2"><Tag size={16}/> التصنيفات</div>
              </button>
              <button 
                onClick={() => setReportType('USER')} 
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${reportType === 'USER' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <div className="flex items-center gap-2"><User size={16}/> الموظفين</div>
              </button>
           </div>
        </div>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-blue-200 text-sm mb-1">إجمالي المبيعات (للفترة المحددة)</p>
              <h2 className="text-3xl font-black">{totalSales.toLocaleString()} <span className="text-lg opacity-80">ر.س</span></h2>
            </div>
            <div className="p-3 bg-white/20 rounded-xl"><TrendingUp size={24}/></div>
          </div>
        </Card>
        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm mb-1">عدد العمليات</p>
              <h2 className="text-3xl font-black text-slate-800">{filteredSales.length}</h2>
            </div>
            <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><FileText size={24}/></div>
          </div>
        </Card>
        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm mb-1">متوسط قيمة الفاتورة</p>
              <h2 className="text-3xl font-black text-slate-800">
                {filteredSales.length > 0 ? (totalSales / filteredSales.length).toFixed(2) : 0} <span className="text-lg text-slate-400 font-normal">ر.س</span>
              </h2>
            </div>
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl"><BarChartIcon size={24}/></div>
          </div>
        </Card>
      </div>

      {/* Visualization Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <Card className="lg:col-span-3 h-[400px]">
           <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
             <BarChartIcon className="text-blue-500"/>
             {reportType === 'GENERAL' ? 'اتجاه المبيعات الزمني' : (reportType === 'CATEGORY' ? 'توزيع المبيعات حسب التصنيف' : 'أداء الموظفين')}
           </h3>
           <ResponsiveContainer width="100%" height="85%">
             {reportType === 'GENERAL' ? (
                <AreaChart data={salesOverTime}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="total" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTotal)" />
                </AreaChart>
             ) : reportType === 'CATEGORY' ? (
                <BarChart data={categoryStats} layout="vertical">
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" width={100} stroke="#94a3b8" />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]}>
                    {categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
             ) : (
                <BarChart data={userStats}>
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
             )}
           </ResponsiveContainer>
         </Card>
      </div>

      {/* Detailed Table */}
      <Card className="overflow-hidden">
        <h3 className="font-bold text-slate-800 mb-4 px-2">تفاصيل التقرير</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 text-slate-500 text-sm">
              {reportType === 'GENERAL' && (
                <tr>
                  <th className="p-4">رقم الفاتورة</th>
                  <th className="p-4">التاريخ</th>
                  <th className="p-4">طريقة الدفع</th>
                  <th className="p-4">الضريبة</th>
                  <th className="p-4">الإجمالي</th>
                </tr>
              )}
              {reportType === 'CATEGORY' && (
                <tr>
                  <th className="p-4">التصنيف</th>
                  <th className="p-4">نسبة من الإجمالي</th>
                  <th className="p-4">إجمالي المبيعات</th>
                </tr>
              )}
              {reportType === 'USER' && (
                <tr>
                  <th className="p-4">الموظف</th>
                  <th className="p-4">عدد العمليات</th>
                  <th className="p-4">متوسط العملية</th>
                  <th className="p-4">إجمالي المبيعات</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportType === 'GENERAL' && filteredSales.map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-mono text-blue-600 font-bold">#{sale.id}</td>
                  <td className="p-4 text-slate-600">{new Date(sale.date).toLocaleDateString('ar-SA')}</td>
                  <td className="p-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs">{sale.paymentMethod}</span></td>
                  <td className="p-4 text-slate-500">{sale.tax.toFixed(2)}</td>
                  <td className="p-4 font-black text-slate-800">{sale.total.toFixed(2)} ر.س</td>
                </tr>
              ))}
              {reportType === 'CATEGORY' && categoryStats.map((cat, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-bold text-slate-700">{cat.name}</td>
                  <td className="p-4 text-slate-500">{((cat.value / totalSales) * 100).toFixed(1)}%</td>
                  <td className="p-4 font-black text-slate-800">{cat.value.toFixed(2)} ر.س</td>
                </tr>
              ))}
              {reportType === 'USER' && userStats.map((user, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-bold text-slate-700">{user.name}</td>
                  <td className="p-4 text-slate-600">{user.count}</td>
                  <td className="p-4 text-slate-500">{(user.value / user.count).toFixed(2)}</td>
                  <td className="p-4 font-black text-green-600">{user.value.toFixed(2)} ر.س</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};