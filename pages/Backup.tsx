import React, { useRef, useState } from 'react';
import { Card, Button, ConfirmModal } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Database, Upload, Download, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';

export const Backup = () => {
  const { showToast } = useUI();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingRestoreContent, setPendingRestoreContent] = useState<string | null>(null);

  const handleDownload = () => {
    const data = db.createBackup();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `titan_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      setPendingRestoreContent(content);
      setIsConfirmOpen(true);
    };
    reader.readAsText(file);
  };

  const executeRestore = () => {
    if (pendingRestoreContent) {
      const success = db.restoreBackup(pendingRestoreContent);
      if (success) showToast('تم استعادة البيانات بنجاح!', 'success');
      else showToast('حدث خطأ أثناء الاستعادة، الملف قد يكون تالفاً.', 'error');
    }
    setIsConfirmOpen(false);
    setPendingRestoreContent(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-10">
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="تأكيد الاستعادة"
        message="هل أنت متأكد من استعادة النسخة؟ سيتم استبدال جميع البيانات الحالية."
        onConfirm={executeRestore}
        onCancel={() => setIsConfirmOpen(false)}
        variant="danger"
      />
      <div className="text-center">
        <h1 className="text-3xl font-black text-slate-800 mb-2">النسخ الاحتياطي والاستعادة</h1>
        <p className="text-slate-500">حماية بياناتك هي أولويتنا القصوى</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <Card className="text-center p-10 hover:border-blue-300 transition-colors cursor-pointer group" onClick={handleDownload}>
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
               <Download size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">تصدير نسخة احتياطية</h3>
            <p className="text-sm text-slate-500 mb-6">تحميل ملف كامل بجميع بيانات النظام (المنتجات، العملاء، المبيعات) إلى جهازك.</p>
            <Button variant="primary" className="w-full">تحميل الآن</Button>
         </Card>

         <Card className="text-center p-10 hover:border-amber-300 transition-colors cursor-pointer group">
            <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
               <Upload size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">استعادة نسخة سابقة</h3>
            <p className="text-sm text-slate-500 mb-6">استرجاع البيانات من ملف محفوظ مسبقاً. انتبه: سيتم حذف البيانات الحالية.</p>
            <input 
               type="file" 
               ref={fileInputRef} 
               className="hidden" 
               accept=".json" 
               onChange={handleRestore}
            />
            <Button variant="glass" className="w-full border-amber-200 text-amber-800 hover:bg-amber-50" onClick={() => fileInputRef.current?.click()}>
               رفع ملف النسخة
            </Button>
         </Card>
      </div>

      <div className="bg-slate-100 p-4 rounded-2xl flex items-start gap-4">
         <div className="p-2 bg-white rounded-lg text-slate-500"><Database size={20}/></div>
         <div>
            <h4 className="font-bold text-slate-800 text-sm">حالة التخزين المحلي</h4>
            <p className="text-xs text-slate-500 mt-1">يتم حفظ البيانات تلقائياً في المتصفح. يوصى بعمل نسخ احتياطي دوري أسبوعياً.</p>
         </div>
         <div className="mr-auto flex items-center gap-2 text-xs font-bold text-green-600 bg-green-100 px-3 py-1 rounded-full">
            <CheckCircle size={14} /> آمن
         </div>
      </div>
    </div>
  );
};