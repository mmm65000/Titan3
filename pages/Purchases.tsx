import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/GlassUI';
import { Truck, Plus, FileText, Phone, X, Save, CheckCircle } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

const PurchaseOrderModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (po: any) => void }) => {
  const [supplier, setSupplier] = useState('');
  const [items, setItems] = useState<{productId: string, quantity: number, cost: number}[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    setProducts(db.getProducts());
  }, []);

  const addItem = () => setItems([...items, { productId: '', quantity: 1, cost: 0 }]);

  const updateItem = (index: number, field: string, value: any) => {
    const updated = [...items];
    // @ts-ignore
    updated[index][field] = value;
    setItems(updated);
  };

  const calculateTotal = () => items.reduce((acc, item) => acc + (item.quantity * item.cost), 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl border border-white/60 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">إنشاء أمر شراء جديد</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <div className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">المورد</label>
             <select 
               className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none"
               value={supplier}
               onChange={(e) => setSupplier(e.target.value)}
             >
               <option value="">اختر المورد...</option>
               <option value="شركة التوريدات العالمية">شركة التوريدات العالمية</option>
               <option value="مؤسسة الأغذية الطازجة">مؤسسة الأغذية الطازجة</option>
             </select>
           </div>
           
           <div>
              <div className="flex justify-between mb-2">
                 <label className="block text-sm font-bold text-slate-700">الأصناف</label>
                 <Button size="sm" variant="glass" onClick={addItem}><Plus size={14}/> إضافة صنف</Button>
              </div>
              <div className="space-y-2">
                 {items.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                       <select 
                         className="flex-[2] p-2 bg-slate-50 rounded-lg border border-slate-200"
                         value={item.productId}
                         onChange={(e) => updateItem(idx, 'productId', e.target.value)}
                       >
                          <option value="">المنتج...</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                       </select>
                       <Input 
                         type="number" 
                         className="flex-1" 
                         placeholder="الكمية" 
                         value={item.quantity}
                         onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))}
                       />
                       <Input 
                         type="number" 
                         className="flex-1" 
                         placeholder="التكلفة" 
                         value={item.cost}
                         onChange={(e) => updateItem(idx, 'cost', Number(e.target.value))}
                       />
                    </div>
                 ))}
              </div>
           </div>

           <div className="flex justify-between items-center bg-slate-100 p-3 rounded-xl">
              <span className="font-bold">الإجمالي المتوقع:</span>
              <span className="font-black text-xl text-blue-600">{calculateTotal()} ر.س</span>
           </div>
           
           <Button variant="primary" className="w-full mt-2" onClick={() => onSave({ supplier, items, total: calculateTotal() })}>
             إصدار الأمر
           </Button>
        </div>
      </div>
    </div>
  );
};

export const Purchases = () => {
  const { showToast } = useUI();
  const [orders, setOrders] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Load from DB + Default Mocks
    const dbOrders = db.getPurchaseOrders();
    setOrders([
      ...dbOrders, 
      { id: 'PO-1023', supplier: 'شركة التوريدات العالمية', date: '2024-03-20', status: 'SHIPPED', total: 15000 },
      { id: 'PO-1024', supplier: 'مؤسسة الأغذية الطازجة', date: '2024-03-22', status: 'PENDING', total: 2400 }
    ]);
  }, []);

  const handleSaveOrder = (data: any) => {
    const newOrder = {
       id: `PO-${Date.now().toString().slice(-4)}`,
       supplier: data.supplier,
       items: data.items,
       total: data.total,
       date: new Date().toISOString().split('T')[0],
       status: 'PENDING'
    };
    db.addPurchaseOrder(newOrder);
    setOrders([...orders, newOrder]);
    setIsModalOpen(false);
  };

  const handleReceive = (id: string) => {
    db.receivePurchaseOrder(id);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'RECEIVED' } : o));
    showToast('تم استلام الشحنة وتحديث المخزون بنجاح', 'success');
  };

  const suppliers = [
    { id: 1, name: 'شركة التوريدات العالمية', phone: '0501234567', balance: 5000 },
    { id: 2, name: 'مؤسسة الأغذية الطازجة', phone: '0509876543', balance: 0 },
  ];

  return (
    <div className="space-y-6">
      <PurchaseOrderModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveOrder} />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">المشتريات والموردين</h1>
          <p className="text-slate-500">إدارة أوامر الشراء وقاعدة بيانات الموردين</p>
        </div>
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => setIsModalOpen(true)}>أمر شراء جديد</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
           <Card className="mb-6">
             <h3 className="font-bold text-slate-800 mb-4">أوامر الشراء النشطة</h3>
             <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead className="bg-slate-50 text-slate-500 text-sm">
                    <tr>
                      <th className="p-3">رقم الطلب</th>
                      <th className="p-3">المورد</th>
                      <th className="p-3">تاريخ التسليم</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">المبلغ</th>
                      <th className="p-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold">{order.id}</td>
                        <td className="p-3">{order.supplier}</td>
                        <td className="p-3 text-sm">{order.date}</td>
                        <td className="p-3">
                           <span className={`text-xs px-2 py-1 rounded font-bold ${
                             order.status === 'RECEIVED' ? 'bg-green-100 text-green-700' :
                             order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                             'bg-amber-100 text-amber-700'
                           }`}>
                             {order.status === 'RECEIVED' ? 'تم الاستلام' : (order.status === 'SHIPPED' ? 'جاري الشحن' : 'قيد الانتظار')}
                           </span>
                        </td>
                        <td className="p-3 font-bold">{order.total} ر.س</td>
                        <td className="p-3">
                           {order.status !== 'RECEIVED' && (
                             <Button size="sm" variant="glass" onClick={() => handleReceive(order.id)}>استلام</Button>
                           )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
           </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-slate-800">قائمة الموردين</h3>
               <Button variant="glass" className="h-8 w-8 p-0 flex items-center justify-center rounded-full"><Plus size={16}/></Button>
            </div>
            <div className="space-y-3">
              {suppliers.map(sup => (
                <div key={sup.id} className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-700">{sup.name}</h4>
                    <span className={`text-xs font-bold ${sup.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                      {sup.balance > 0 ? `له ${sup.balance}` : 'خالص'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-slate-400 text-xs">
                    <Phone size={12} />
                    <span>{sup.phone}</span>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="glass" className="w-full mt-4 text-sm">عرض كل الموردين</Button>
          </Card>
        </div>
      </div>
    </div>
  );
};