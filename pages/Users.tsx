import React, { useState, useEffect } from 'react';
import { Card, Button, Input, ConfirmationModal } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { User, UserRole } from '../types';
import { UserPlus, Trash2, Shield, User as UserIcon, X, Save, Edit } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const UserModal = ({ isOpen, onClose, user, onSave }: { isOpen: boolean; onClose: () => void; user: User | null; onSave: (u: Partial<User>) => void }) => {
  const [formData, setFormData] = useState({ name: '', username: '', role: UserRole.CASHIER });

  useEffect(() => {
    if (user) {
      setFormData({ name: user.name, username: user.username, role: user.role });
    } else {
      setFormData({ name: '', username: '', role: UserRole.CASHIER });
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">{user ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الاسم الكامل</label>
             <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">اسم المستخدم (للدخول)</label>
             <Input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
           </div>
           <div>
             <label className="block text-sm font-bold text-slate-700 mb-1">الدور والصلاحية</label>
             <select 
               className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none"
               value={formData.role}
               onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
             >
               <option value={UserRole.ADMIN}>مدير النظام (Admin)</option>
               <option value={UserRole.MANAGER}>مدير فرع (Manager)</option>
               <option value={UserRole.CASHIER}>كاشير (Cashier)</option>
               <option value={UserRole.HR}>موارد بشرية (HR)</option>
               <option value={UserRole.ACCOUNTANT}>محاسب (Accountant)</option>
             </select>
           </div>
           {!user && (
             <div className="text-xs text-slate-500 bg-blue-50 p-3 rounded-lg">
                كلمة المرور الافتراضية للمستخدمين الجدد هي: <strong>password</strong>
             </div>
           )}
           
           <Button type="submit" variant="primary" className="w-full mt-2" icon={<Save size={18}/>}>حفظ</Button>
        </form>
      </div>
    </div>
  );
}

export const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    setUsers(db.getUsers());
  }, []);

  const handleDelete = () => {
    if (deleteId) {
      db.deleteUser(deleteId);
      setUsers(db.getUsers());
      setDeleteId(null);
    }
  };

  const handleSaveUser = (userData: Partial<User>) => {
    if (editingUser) {
      db.updateUser({ ...editingUser, ...userData } as User);
    } else {
      const user: User = {
        id: Date.now().toString(),
        name: userData.name!,
        username: userData.username!,
        role: userData.role!,
        storeId: 'demo-store'
      };
      db.addUser(user);
    }
    setUsers(db.getUsers());
    setModalOpen(false);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <ConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="حذف المستخدم"
        message="هل أنت متأكد من رغبتك في حذف هذا المستخدم؟ لا يمكنه الدخول للنظام بعد ذلك."
      />

      <UserModal isOpen={modalOpen} onClose={() => setModalOpen(false)} user={editingUser} onSave={handleSaveUser} />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">إدارة المستخدمين</h1>
          <p className="text-slate-500">إضافة وتعديل صلاحيات الموظفين</p>
        </div>
        <Button variant="primary" icon={<UserPlus size={18} />} onClick={openAddModal}>مستخدم جديد</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(u => (
          <Card key={u.id} className="relative group hover:border-blue-300 transition-colors">
            {u.id !== currentUser?.id && u.id !== '1' && (
              <div className="absolute top-4 left-4 flex gap-2">
                <button 
                  onClick={() => openEditModal(u)} 
                  className="text-slate-300 hover:text-blue-500 transition-colors"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => setDeleteId(u.id)} 
                  className="text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}

            <div className="flex items-center gap-4 mb-4">
               <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${u.role === UserRole.ADMIN ? 'bg-gradient-to-br from-purple-500 to-indigo-600' : 'bg-gradient-to-br from-blue-400 to-cyan-500'}`}>
                 {u.name.charAt(0)}
               </div>
               <div>
                 <h3 className="font-bold text-lg text-slate-800">{u.name}</h3>
                 <p className="text-sm text-slate-500">@{u.username}</p>
               </div>
            </div>
            
            <div className="flex items-center gap-2 mb-2">
               <Shield size={16} className="text-slate-400" />
               <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                 u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 
                 u.role === UserRole.CASHIER ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
               }`}>
                 {u.role}
               </span>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-4 pt-4 border-t border-slate-100">
               <UserIcon size={14} />
               <span>Store ID: {u.storeId}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};