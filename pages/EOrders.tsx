import React, { useState, useEffect } from 'react';
import { Card, Button } from '../components/GlassUI';
import { ShoppingBag, Truck, CheckCircle, Clock, X, User, Phone, MapPin, Package, ArrowRight, Save } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';
import { Sale } from '../types';

const OrderDetailsModal = ({ order, isOpen, onClose, onUpdateStatus }: { order: any, isOpen: boolean, onClose: () => void, onUpdateStatus: (id: string, status: string) => void }) => {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-panel bg-white/95 w-full max-w-2xl rounded-3xl p-8 shadow-2xl relative border border-white/60 animate-in zoom-in-95">
        <button onClick={onClose} className="absolute top-6 left-6 text-slate-400 hover:text-red-500 transition-colors"><X size={24}/></button>
        
        <div className="mb-6 border-b border-slate-100 pb-4">
           <div className="flex justify-between items-center">
              <div>
                 <h3 className="text-2xl font-black text-slate-800">طلب رقم #{order.id}</h3>
                 <p className="text-sm text-slate-500">{new Date(order.date).toLocaleString('ar-SA')}</p>
              </div>
              <div className="text-left">
                 <p className="text-sm font-bold text-slate-500">حالة الطلب</p>
                 <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                    order.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                    order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                 }`}>
                    {order.status === 'PENDING' ? 'قيد الانتظار' : order.status === 'SHIPPED' ? 'تم الشحن' : 'مكتمل'}
                 </span>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
           <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
              <h4 className="font-bold text-slate-800 flex items-center gap-2"><User size={16}/> بيانات العميل</h4>
              <p className="text-sm text-slate-600 font-medium">{order.customer}</p>
              <p className="text-sm text-slate-500 flex items-center gap-2"><Phone size={14}/> {order.phone || '05xxxxxxxx'}</p>
              <p className="text-sm text-slate-500 flex items-center gap-2"><MapPin size={14}/> {order.location || 'العنوان المسجل'}</p>
           </div>
           <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
              <h4 className="font-bold text-slate-800 flex items-center gap-2"><Package size={16}/> ملخص الطلب</h4>
              <div className="flex justify-between text-sm">
                 <span className="text-slate-500">عدد الأصناف</span>
                 <span className="font-bold">{order.items.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                 <span className="text-slate-500">الإجمالي</span>
                 <span className="font-black text-lg text-blue-600">{order.total.toFixed(2)} ر.س</span>
              </div>
           </div>
        </div>

        <div className="mb-8">
           <h4 className="font-bold text-slate-800 mb-3">تفاصيل المنتجات</h4>
           <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-right text-sm">
                 <thead className="bg-slate-50 text-slate-500">
                    <tr>
                       <th className="p-3">المنتج</th>
                       <th className="p-3">الكمية</th>
                       <th className="p-3">السعر</th>
                       <th className="p-3">الإجمالي</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {order.items.map((item: any, idx: number) => (
                       <tr key={idx}>
                          <td className="p-3 font-bold text-slate-700">{item.name}</td>
                          <td className="p-3">{item.quantity}</td>
                          <td className="p-3">{item.price}</td>
                          <td className="p-3 font-bold">{(item.price * item.quantity).toFixed(2)}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>

        <div className="flex justify-end gap-3">
           {order.status === 'PENDING' && (
              <Button variant="primary" onClick={() => { onUpdateStatus(order.id, 'SHIPPED'); onClose(); }} icon={<Truck size={18}/>}>
                 شحن الطلب (خصم المخزون)
              </Button>
           )}
           {order.status === 'SHIPPED' && (
              <Button variant="success" onClick={() => { onUpdateStatus(order.id, 'DELIVERED'); onClose(); }} icon={<CheckCircle size={18}/>}>
                 تأكيد التوصيل (إغلاق الطلب)
              </Button>
           )}
           {order.status === 'DELIVERED' && (
              <Button variant="glass" disabled>تم إكمال الطلب</Button>
           )}
        </div>
      </div>
    </div>
  );
};

export const EOrders = () => {
  const { showToast } = useUI();
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    setOrders(db.getEOrders());
  }, []);

  const handleStatusUpdate = (id: string, newStatus: string) => {
    const orderToUpdate = orders.find(o => o.id === id);
    if (!orderToUpdate) return;

    if (newStatus === 'SHIPPED') {
        // Deduct Stock
        if (orderToUpdate.items && orderToUpdate.items.length > 0) {
            orderToUpdate.items.forEach((item: any) => {
                db.updateProductStock(item.id, item.quantity, 'REMOVE');
            });
            showToast(`تم شحن الطلب #${id} وخصم الكميات من المخزون.`, 'success');
        }
    } else if (newStatus === 'DELIVERED') {
        // Create Sale Record
        const taxRate = 0.15;
        const subtotal = orderToUpdate.total / (1 + taxRate);
        const tax = orderToUpdate.total - subtotal;

        const sale: Sale = {
            id: id,
            date: Date.now(),
            items: orderToUpdate.items,
            subtotal: parseFloat(subtotal.toFixed(2)),
            tax: parseFloat(tax.toFixed(2)),
            discount: 0,
            total: orderToUpdate.total,
            paymentMethod: 'CARD', // Assume online payment
            cashierId: 'online-store',
            customerId: orderToUpdate.customer
        };
        // Pass false to updateInventory because stock was already deducted when SHIPPED
        db.addSale(sale, false);
        showToast(`تم توصيل الطلب #${id} وإضافته إلى سجل المبيعات المالية.`, 'success');
    }

    const updatedOrder = { ...orderToUpdate, status: newStatus };
    db.updateEOrder(updatedOrder);
    setOrders(prev => prev.map(o => o.id === id ? updatedOrder : o));
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'PENDING': return <span className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-bold"><Clock size={12}/> قيد الانتظار</span>;
      case 'SHIPPED': return <span className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-bold"><Truck size={12}/> تم الشحن</span>;
      case 'DELIVERED': return <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold"><CheckCircle size={12}/> تم التوصيل</span>;
      default: return null;
    }
  };

  const stats = {
    pending: orders.filter(o => o.status === 'PENDING').length,
    shipped: orders.filter(o => o.status === 'SHIPPED').length,
    delivered: orders.filter(o => o.status === 'DELIVERED').length,
  };

  return (
    <div className="space-y-6">
      <OrderDetailsModal 
        isOpen={!!selectedOrder} 
        order={selectedOrder} 
        onClose={() => setSelectedOrder(null)} 
        onUpdateStatus={handleStatusUpdate}
      />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">إدارة الطلبات</h1>
          <p className="text-slate-500">معالجة الطلبات الواردة من المتجر الإلكتروني</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="bg-white border-l-4 border-amber-500">
          <div className="flex justify-between items-start">
             <div>
               <p className="text-slate-500 text-sm">طلبات جديدة</p>
               <h2 className="text-3xl font-black text-slate-800 mt-1">{stats.pending}</h2>
             </div>
             <div className="p-3 bg-amber-50 rounded-xl text-amber-500"><ShoppingBag /></div>
          </div>
        </Card>
        <Card className="bg-white border-l-4 border-blue-500">
          <div className="flex justify-between items-start">
             <div>
               <p className="text-slate-500 text-sm">جاري التوصيل</p>
               <h2 className="text-3xl font-black text-slate-800 mt-1">{stats.shipped}</h2>
             </div>
             <div className="p-3 bg-blue-50 rounded-xl text-blue-500"><Truck /></div>
          </div>
        </Card>
        <Card className="bg-white border-l-4 border-green-500">
          <div className="flex justify-between items-start">
             <div>
               <p className="text-slate-500 text-sm">مكتملة</p>
               <h2 className="text-3xl font-black text-slate-800 mt-1">{stats.delivered}</h2>
             </div>
             <div className="p-3 bg-green-50 rounded-xl text-green-500"><CheckCircle /></div>
          </div>
        </Card>
      </div>

      <Card>
        <table className="w-full text-right">
          <thead className="bg-slate-50 text-slate-500 text-sm">
            <tr>
              <th className="p-4">رقم الطلب</th>
              <th className="p-4">العميل</th>
              <th className="p-4">التاريخ</th>
              <th className="p-4">الأصناف</th>
              <th className="p-4">الإجمالي</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">الإجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-slate-50 transition-colors cursor-pointer group" onClick={() => setSelectedOrder(order)}>
                <td className="p-4 font-bold text-blue-600 font-mono">{order.id}</td>
                <td className="p-4 font-bold text-slate-700">{order.customer}</td>
                <td className="p-4 text-slate-500 text-sm">{new Date(order.date).toLocaleDateString('ar-SA')}</td>
                <td className="p-4">{order.items ? order.items.length : 0}</td>
                <td className="p-4 font-bold">{order.total} ر.س</td>
                <td className="p-4">{getStatusBadge(order.status)}</td>
                <td className="p-4">
                   <button className="text-slate-400 group-hover:text-blue-600 transition-colors">
                      <ArrowRight size={18} />
                   </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-400">
                        لا توجد طلبات حتى الآن
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
};