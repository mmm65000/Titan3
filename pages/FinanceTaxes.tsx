import React from 'react';
import { Card, Button } from '../components/GlassUI';
import { FileText, PieChart, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { db } from '../services/mockDb';

export const FinanceTaxes = () => {
  const tenant = db.getTenant();

  const handleDownload = () => {
    const doc = new jsPDF();
    doc.addFont("Cairo-Regular.ttf", "Cairo", "normal");
    doc.setFont("Cairo");

    // Header
    doc.setFontSize(18);
    doc.text("VAT Return Report / إقرار ضريبة القيمة المضافة", 105, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.text(`Company: ${tenant.name}`, 190, 30, { align: "right" });
    doc.text(`Tax Number: 300012345600003`, 190, 35, { align: "right" });
    doc.text(`Period: Q1 2024`, 190, 40, { align: "right" });

    // Table Data
    let y = 50;
    doc.setLineWidth(0.5);
    doc.line(10, y, 200, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.text("Item / البند", 190, y, { align: "right" });
    doc.text("Amount / المبلغ", 100, y, { align: "center" });
    doc.text("Tax (15%) / الضريبة", 20, y, { align: "left" });
    y += 5;
    doc.line(10, y, 200, y);
    y += 10;

    const rows = [
        { label: "المبيعات (Sales)", amount: 103000, tax: 15450 },
        { label: "المشتريات (Purchases)", amount: 28000, tax: 4200 },
    ];

    rows.forEach(row => {
        doc.text(row.label, 190, y, { align: "right" });
        doc.text(`${row.amount.toLocaleString()} SAR`, 100, y, { align: "center" });
        doc.text(`${row.tax.toLocaleString()} SAR`, 20, y, { align: "left" });
        y += 10;
    });

    doc.line(10, y, 200, y);
    y += 10;
    doc.setFontSize(14);
    doc.setFont("helvetica", 'bold');
    doc.text("Net VAT Due / صافي الضريبة المستحقة", 190, y, { align: "right" });
    doc.text("11,250.00 SAR", 20, y, { align: "left" });

    doc.save("vat-return-q1-2024.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">التقارير الضريبية</h1>
          <p className="text-slate-500">إقرار ضريبة القيمة المضافة (VAT)</p>
        </div>
        <Button variant="glass" icon={<Download size={18} />} onClick={handleDownload}>تحميل الإقرار (PDF)</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-800 text-white">
          <p className="text-slate-400 mb-1">ضريبة المبيعات (مستحقة)</p>
          <h2 className="text-3xl font-black text-green-400">15,450 ر.س</h2>
        </Card>
        <Card className="bg-slate-800 text-white">
          <p className="text-slate-400 mb-1">ضريبة المشتريات (مستردة)</p>
          <h2 className="text-3xl font-black text-red-400">4,200 ر.س</h2>
        </Card>
        <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
          <p className="text-blue-200 mb-1">صافي الضريبة المستحقة</p>
          <h2 className="text-3xl font-black">11,250 ر.س</h2>
          <p className="text-xs text-blue-300 mt-2">واجبة السداد قبل 30 مارس</p>
        </Card>
      </div>

      <Card>
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <FileText className="text-blue-500" />
          تفاصيل الإقرار الضريبي - الربع الأول 2024
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm">
                <th className="p-4 border-b">البند</th>
                <th className="p-4 border-b">المبلغ الخاضع للضريبة</th>
                <th className="p-4 border-b">مبلغ الضريبة (15%)</th>
                <th className="p-4 border-b">ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-4 border-b font-bold">المبيعات المحلية (Standard Rated)</td>
                <td className="p-4 border-b">103,000.00 ر.س</td>
                <td className="p-4 border-b font-bold text-slate-800">15,450.00 ر.س</td>
                <td className="p-4 border-b text-sm text-slate-500">مبيعات التجزئة والجملة</td>
              </tr>
              <tr>
                <td className="p-4 border-b font-bold">المشتريات المحلية</td>
                <td className="p-4 border-b">28,000.00 ر.س</td>
                <td className="p-4 border-b font-bold text-slate-800">4,200.00 ر.س</td>
                <td className="p-4 border-b text-sm text-slate-500">فواتير موردين ضريبية</td>
              </tr>
              <tr className="bg-blue-50/50">
                <td className="p-4 font-black text-blue-800">الصافي المستحق</td>
                <td className="p-4"></td>
                <td className="p-4 font-black text-blue-800 text-lg">11,250.00 ر.س</td>
                <td className="p-4"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};