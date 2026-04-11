
import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Input, ConfirmationModal } from '../components/GlassUI';
import { db } from '../services/mockDb';
import { Product } from '../types';
import { Search, Filter, Plus, Edit, AlertTriangle, TrendingDown, ArrowRightLeft, Package, Calendar, Tag, Box, Trash2, X, Check, Save, WifiOff, Image as ImageIcon, Upload, GripHorizontal } from 'lucide-react';
// Fix: Re-importing from react-router-dom to resolve module export errors
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useUI } from '../contexts/UIContext';

// --- Reusable Modal for Managing Lists (Units, Categories) ---
const MasterDataModal = ({ isOpen, onClose, title, items, onAdd, onEdit, onDelete }: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  items: any[]; 
  onAdd: (name: string) => void; 
  onEdit: (id: string, name: string) => void;
  onDelete: (id: string) => void 
}) => {
  const [newItem, setNewItem] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  if (!isOpen) return null;

  const handleAdd = () => {
    if (newItem.trim()) {
      onAdd(newItem.trim());
      setNewItem('');
    }
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setEditName(item.name);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
        onEdit(editingId, editName.trim());
        setEditingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-lg font-bold text-slate-800">{title}</h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <div className="flex gap-2 mb-4">
           <Input 
             value={newItem} 
             onChange={e => setNewItem(e.target.value)} 
             placeholder="أضف جديد..." 
             className="flex-1"
             onKeyDown={e => e.key === 'Enter' && handleAdd()}
           />
           <Button variant="primary" size="sm" onClick={handleAdd}><Plus size={18}/></Button>
        </div>

        <div className="max-h-[300px] overflow-y-auto space-y-2 custom-scrollbar">
           {items.length === 0 && <p className="text-center text-slate-400 text-sm">القائمة فارغة</p>}
           {items.map(item => (
             <div key={item.id} className="flex justify-between items-center p-3 bg-white/50 rounded-xl group border border-white/40 hover:bg-white/80 transition-colors">
                {editingId === item.id ? (
                    <div className="flex gap-2 flex-1">
                        <Input value={editName} onChange={e => setEditName(e.target.value)} className="!py-1 !px-2 h-8 text-sm" autoFocus />
                        <button onClick={saveEdit} className="text-green-600 hover:text-green-800"><Check size={16}/></button>
                        <button onClick={() => setEditingId(null)} className="text-red-400 hover:text-red-600"><X size={16}/></button>
                    </div>
                ) : (
                    <>
                        <span className="text-slate-700 font-bold flex-1">{item.name}</span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => startEdit(item)} className="text-slate-400 hover:text-blue-500">
                                <Edit size={16} />
                            </button>
                            <button onClick={() => onDelete(item.id)} className="text-slate-400 hover:text-red-500">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </>
                )}
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

const TransferModal = ({ isOpen, onClose, products }: { isOpen: boolean; onClose: () => void; products: Product[] }) => {
  const { showToast } = useUI();
  const [selectedProduct, setSelectedProduct] = useState('');
  const [toBranch, setToBranch] = useState('فرع الشمال');
  const [quantity, setQuantity] = useState(0);

  if (!isOpen) return null;

  const handleTransfer = () => {
     if(!selectedProduct || quantity <= 0) return;
     db.transferStock(selectedProduct, 'الفرع الرئيسي', toBranch, quantity);
     showToast('تم تحويل المخزون بنجاح وتسجيل الحركة في النظام.', 'success');
     onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-white/60">
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
             <ArrowRightLeft size={20} className="text-blue-500"/>
             تحويل مخزون بين الفروع
           </h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">المنتج</label>
            <select 
              className="w-full p-3 bg-white/50 rounded-xl border border-white/60 outline-none focus:ring-2 focus:ring-blue-500/20"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option value="">اختر المنتج...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} (المتوفر: {p.stock})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">من فرع</label>
               <input value="الفرع الرئيسي" disabled className="w-full p-3 bg-slate-100/50 rounded-xl border border-white/60 text-slate-500" />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">إلى فرع</label>
               <select 
                  className="w-full p-3 bg-white/50 rounded-xl border border-white/60 outline-none"
                  value={toBranch}
                  onChange={(e) => setToBranch(e.target.value)}
               >
                 <option>فرع الشمال</option>
                 <option>فرع المطار</option>
                 <option>المستودع المركزي</option>
               </select>
             </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">الكمية</label>
            <Input type="number" placeholder="0" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </div>
          
          <Button variant="primary" className="w-full mt-2" onClick={handleTransfer}>
            تأكيد التحويل
          </Button>
        </div>
      </div>
    </div>
  );
};

const ProductModal = ({ isOpen, onClose, product, onSave, units, categories, onOpenUnits, onOpenCategories }: { 
  isOpen: boolean; 
  onClose: () => void; 
  product: Product | null; 
  onSave: (p: Product) => void;
  units: any[];
  categories: any[];
  onOpenUnits: () => void;
  onOpenCategories: () => void;
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', barcode: '', price: 0, cost: 0, stock: 0, category: '', unit: '', minStockAlert: 5, image: '', images: []
  });
  
  const [imageUrlInput, setImageUrlInput] = useState('');
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  useEffect(() => {
    if (product) {
      setFormData({
        ...product,
        images: product.images || (product.image ? [product.image] : [])
      });
    } else {
      setFormData({ 
        name: '', barcode: '', price: 0, cost: 0, stock: 0, 
        category: categories[0]?.name || '', 
        unit: units[0]?.name || '', 
        minStockAlert: 5, image: '', images: []
      });
    }
  }, [product, isOpen, units, categories]);

  // Update main image when images array changes
  useEffect(() => {
    if (formData.images && formData.images.length > 0) {
      setFormData(prev => ({ ...prev, image: prev.images![0] }));
    } else {
      setFormData(prev => ({ ...prev, image: '' }));
    }
  }, [formData.images]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as Product);
  };

  // --- Drag & Drop Handlers ---
  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newImages: string[] = [];
    
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setFormData(prev => ({
              ...prev,
              images: [...(prev.images || []), e.target!.result as string]
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    dragItem.current = position;
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    dragOverItem.current = position;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null) {
        const _images = [...(formData.images || [])];
        const draggedItemContent = _images[dragItem.current];
        _images.splice(dragItem.current, 1);
        _images.splice(dragOverItem.current, 0, draggedItemContent);
        setFormData(prev => ({ ...prev, images: _images }));
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const removeImage = (index: number) => {
    const _images = [...(formData.images || [])];
    _images.splice(index, 1);
    setFormData(prev => ({ ...prev, images: _images }));
  };

  const addUrlImage = () => {
    if(imageUrlInput) {
      setFormData(prev => ({ ...prev, images: [...(prev.images || []), imageUrlInput] }));
      setImageUrlInput('');
    }
  };

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto ${!isOpen ? 'hidden' : ''}`}>
      <div className="bg-white/90 backdrop-blur-2xl rounded-3xl p-8 w-full max-w-2xl shadow-2xl border border-white/60 my-auto">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xl font-bold text-slate-800">
             {product ? 'تعديل منتج' : 'إضافة منتج جديد'}
           </h3>
           <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500" /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">اسم المنتج</label>
               <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">الباركود</label>
               <Input required value={formData.barcode} onChange={e => setFormData({...formData, barcode: e.target.value})} />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">السعر (بيع)</label>
               <Input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">التكلفة (شراء)</label>
               <Input type="number" required value={formData.cost} onChange={e => setFormData({...formData, cost: Number(e.target.value)})} />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">الكمية الحالية</label>
               <Input type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div className="relative">
               <label className="block text-sm font-bold text-slate-700 mb-1 flex justify-between">
                   التصنيف
                   <button type="button" onClick={onOpenCategories} className="text-blue-600 text-xs hover:underline flex items-center gap-1"><Plus size={10}/> جديد</button>
               </label>
               <select 
                 className="w-full p-3 bg-white/50 rounded-xl border border-white/60 outline-none"
                 value={formData.category}
                 onChange={e => setFormData({...formData, category: e.target.value})}
                 required
               >
                 <option value="">اختر تصنيف...</option>
                 {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
               </select>
             </div>
             <div className="relative">
               <label className="block text-sm font-bold text-slate-700 mb-1 flex justify-between">
                   الوحدة
                   <button type="button" onClick={onOpenUnits} className="text-blue-600 text-xs hover:underline flex items-center gap-1"><Plus size={10}/> جديد</button>
               </label>
               <select 
                 className="w-full p-3 bg-white/50 rounded-xl border border-white/60 outline-none"
                 value={formData.unit}
                 onChange={e => setFormData({...formData, unit: e.target.value})}
                 required
               >
                 <option value="">اختر وحدة...</option>
                 {units.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">حد الطلب</label>
               <Input type="number" value={formData.minStockAlert} onChange={e => setFormData({...formData, minStockAlert: Number(e.target.value)})} />
             </div>
          </div>

          {/* Image Upload Area */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
             <label className="block text-sm font-bold text-slate-700 mb-3">صور المنتج (اسحب للترتيب)</label>
             
             {/* Drop Zone */}
             <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-white hover:border-blue-400 transition-colors mb-4 group cursor-pointer">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-blue-500">
                   <Upload size={32} className="mb-2" />
                   <p className="text-sm font-bold">اضغط أو اسحب الصور هنا</p>
                   <p className="text-xs opacity-70">JPG, PNG, WEBP</p>
                </div>
             </div>

             {/* URL Input */}
             <div className="flex gap-2 mb-4">
                <Input 
                  placeholder="أو أضف رابط صورة خارجي..." 
                  value={imageUrlInput} 
                  onChange={e => setImageUrlInput(e.target.value)}
                  className="flex-1 text-sm h-10"
                />
                <Button type="button" variant="glass" size="sm" onClick={addUrlImage} disabled={!imageUrlInput}>
                   <Plus size={16} />
                </Button>
             </div>

             {/* Draggable Grid */}
             {formData.images && formData.images.length > 0 ? (
                <div className="grid grid-cols-4 gap-3">
                   {formData.images.map((img, index) => (
                      <div 
                        key={index}
                        className="relative aspect-square bg-white rounded-xl border border-slate-200 overflow-hidden group cursor-grab active:cursor-grabbing shadow-sm"
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragEnter={(e) => handleDragEnter(e, index)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => e.preventDefault()}
                      >
                         <img src={img} alt={`product-${index}`} className="w-full h-full object-cover" />
                         
                         {/* Overlay controls */}
                         <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <GripHorizontal className="text-white opacity-80" />
                            <button 
                              type="button" 
                              onClick={() => removeImage(index)}
                              className="bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                            >
                               <X size={14} />
                            </button>
                         </div>
                         
                         {/* Badge for Main Image */}
                         {index === 0 && (
                            <div className="absolute top-1 right-1 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm font-bold">
                               رئيسية
                            </div>
                         )}
                      </div>
                   ))}
                </div>
             ) : (
                <div className="text-center text-slate-400 text-sm py-2">لا توجد صور</div>
             )}
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="glass" onClick={onClose}>إلغاء</Button>
            <Button type="submit" variant="primary" icon={<Save size={18}/>}>حفظ المنتج</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const Inventory = () => {
  const { showToast } = useUI();
  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showAiAnalysis, setShowAiAnalysis] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showTransfer, setShowTransfer] = useState(false);
  
  // Modals State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [unitsModalOpen, setUnitsModalOpen] = useState(false);
  const [catsModalOpen, setCatsModalOpen] = useState(false);
  
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const { hasPermission } = useAuth();
  
  const location = useLocation();
  const [showLowStock, setShowLowStock] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const refreshData = () => {
    setProducts(db.getProducts());
    setUnits(db.getUnits());
    setCategories(db.getCategories());
  };

  useEffect(() => {
    refreshData();
    if(location.pathname.includes('alerts')) {
        setShowLowStock(true);
    }
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
        window.removeEventListener('online', handleStatus);
        window.removeEventListener('offline', handleStatus);
    };
  }, [location.pathname]);

  const handleAiAnalysis = () => {
    setShowAiAnalysis(true);
    setTimeout(() => setShowAiAnalysis(false), 3000);
  };

  const getDaysUntilExpiry = (expiryDate?: number) => {
    if (!expiryDate) return null;
    const diff = expiryDate - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const handleDelete = () => {
    if (deleteId) {
      db.deleteProduct(deleteId);
      refreshData();
      setDeleteId(null);
    }
  };

  const handleSaveProduct = (product: Product) => {
    if (editingProduct) {
      db.updateProduct(product);
    } else {
      db.addProduct({ ...product, id: Date.now().toString() });
    }
    refreshData();
    setProductModalOpen(false);
  };

  // --- Units CRUD ---
  const handleAddUnit = (name: string) => { db.addUnit(name); setUnits(db.getUnits()); };
  const handleEditUnit = (id: string, name: string) => { db.updateUnit(id, name); setUnits(db.getUnits()); };
  const handleDeleteUnit = (id: string) => { db.deleteUnit(id); setUnits(db.getUnits()); };

  // --- Categories CRUD ---
  const handleAddCategory = (name: string) => { db.addCategory(name); setCategories(db.getCategories()); };
  const handleEditCategory = (id: string, name: string) => { db.updateCategory(id, name); setCategories(db.getCategories()); };
  const handleDeleteCategory = (id: string) => { db.deleteCategory(id); setCategories(db.getCategories()); };

  const openAddModal = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const toggleFilter = () => {
    if (filterCategory) setFilterCategory(null);
    else {
        if (products.length > 0) setFilterCategory(products[0].category);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.includes(searchTerm) || p.barcode.includes(searchTerm) || p.category.includes(searchTerm);
    const matchesFilter = filterCategory ? p.category === filterCategory : true;
    if (showLowStock) {
      return matchesSearch && matchesFilter && p.stock <= p.minStockAlert;
    }
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <ConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="حذف المنتج"
        message="هل أنت متأكد من رغبتك في حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء."
      />

      <TransferModal 
        isOpen={showTransfer} 
        onClose={() => setShowTransfer(false)} 
        products={products}
      />

      {/* Main Product Modal */}
      <ProductModal 
        isOpen={productModalOpen} 
        onClose={() => setProductModalOpen(false)} 
        product={editingProduct} 
        onSave={handleSaveProduct} 
        units={units}
        categories={categories}
        onOpenUnits={() => setUnitsModalOpen(true)}
        onOpenCategories={() => setCatsModalOpen(true)}
      />

      {/* Management Modals */}
      <MasterDataModal 
        isOpen={unitsModalOpen} 
        onClose={() => setUnitsModalOpen(false)} 
        title="إدارة الوحدات" 
        items={units} 
        onAdd={handleAddUnit}
        onEdit={handleEditUnit}
        onDelete={handleDeleteUnit}
      />
      <MasterDataModal 
        isOpen={catsModalOpen} 
        onClose={() => setCatsModalOpen(false)} 
        title="إدارة التصنيفات" 
        items={categories} 
        onAdd={handleAddCategory}
        onEdit={handleEditCategory}
        onDelete={handleDeleteCategory}
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
            <div>
                <h1 className="text-3xl font-black text-slate-800">{showLowStock ? 'تنبيهات النواقص' : 'إدارة المخزون'}</h1>
                <p className="text-slate-500">متابعة المنتجات، الكميات، الصلاحيات والتوريد</p>
            </div>
            {!isOnline && (
                <div className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-bold flex items-center gap-1 animate-pulse">
                    <WifiOff size={12}/> Offline Mode
                </div>
            )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="glass" icon={<ArrowRightLeft size={18} />} onClick={() => setShowTransfer(true)}>تحويل</Button>
          <Button variant="glass" icon={<Box size={18} />} onClick={() => setUnitsModalOpen(true)}>الوحدات</Button>
          <Button variant="glass" icon={<Tag size={18} />} onClick={() => setCatsModalOpen(true)}>التصنيفات</Button>
          <Button variant="primary" icon={<Plus size={18} />} onClick={openAddModal}>إضافة منتج</Button>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Input 
            placeholder="بحث عن منتج (اسم، باركود، تصنيف)..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
        </div>
        <Button 
            variant={showLowStock ? 'danger' : 'glass'} 
            icon={<AlertTriangle size={18} />} 
            onClick={() => setShowLowStock(!showLowStock)}
            className={showLowStock ? 'shadow-red-500/20' : ''}
        >
            {showLowStock ? 'عرض الكل' : 'النواقص فقط'}
        </Button>
        <Button variant={filterCategory ? 'primary' : 'glass'} icon={<Filter size={18} />} onClick={toggleFilter}>
            {filterCategory ? `تصفية: ${filterCategory}` : 'تصفية'}
        </Button>
        <Button variant="glass" onClick={handleAiAnalysis} className="text-purple-600 border-purple-200 bg-purple-50">
           {showAiAnalysis ? 'جاري التحليل...' : 'تحليل الأسعار (AI)'}
        </Button>
      </div>

      {showAiAnalysis && (
        <Card className="bg-gradient-to-r from-purple-100 to-indigo-100 border-purple-200">
          <div className="flex gap-4 items-center">
             <div className="p-3 bg-white rounded-full shadow-sm animate-pulse">
                <TrendingDown className="text-purple-600" />
             </div>
             <div>
               <h3 className="font-bold text-purple-900">اقتراح الذكاء الاصطناعي</h3>
               <p className="text-sm text-purple-700">بناءً على أسعار السوق الحالية، نقترح خفض سعر "ايفون 15" بنسبة 2% لزيادة المبيعات المتوقعة بنسبة 15%.</p>
             </div>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden" noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-right min-w-[800px]">
            <thead className="bg-white/50 backdrop-blur-md text-slate-500 text-sm border-b border-white/60">
              <tr>
                <th className="p-4 font-bold">المنتج</th>
                <th className="p-4 font-bold">الباركود</th>
                <th className="p-4 font-bold">التصنيف</th>
                <th className="p-4 font-bold">الوحدة</th>
                <th className="p-4 font-bold">السعر</th>
                <th className="p-4 font-bold">المخزون</th>
                <th className="p-4 font-bold">الصلاحية</th>
                <th className="p-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/40">
              {filteredProducts.map(product => {
                const daysLeft = getDaysUntilExpiry(product.expiryDate);
                const isExpiringSoon = daysLeft !== null && daysLeft <= 30;
                
                // Stock Visual Logic
                const maxStock = Math.max(product.minStockAlert * 3, 20); 
                const percentage = Math.min(100, (product.stock / maxStock) * 100);
                
                let stockColor = "bg-emerald-500";
                let stockTrack = "bg-emerald-100";
                let stockText = "text-emerald-700";
                
                if (product.stock <= product.minStockAlert) {
                  stockColor = "bg-red-500";
                  stockTrack = "bg-red-100";
                  stockText = "text-red-700";
                } else if (product.stock <= product.minStockAlert * 1.5) {
                  stockColor = "bg-amber-500";
                  stockTrack = "bg-amber-100";
                  stockText = "text-amber-700";
                }

                return (
                <tr key={product.id} className="hover:bg-white/40 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <img src={product.image || 'https://via.placeholder.com/150'} className="w-10 h-10 rounded-xl object-cover bg-white shadow-sm border border-white/60" alt="" />
                    <div>
                      <span className="font-bold text-slate-700 block">{product.name}</span>
                      {product.subCategory && <span className="text-[10px] text-slate-400">{product.subCategory}</span>}
                    </div>
                  </td>
                  <td className="p-4 text-slate-500 font-mono text-sm">{product.barcode}</td>
                  <td className="p-4">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs border border-blue-100">{product.category}</span>
                  </td>
                  <td className="p-4 text-sm font-bold text-slate-600">{product.unit}</td>
                  <td className="p-4 font-bold">{product.price} <span className="text-[10px] text-slate-400 font-normal">ر.س</span></td>
                  <td className="p-4">
                    <div className="w-28">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`font-black ${stockText}`}>{product.stock}</span>
                        {product.stock <= product.minStockAlert && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-red-600 bg-red-50 px-1 py-0.5 rounded">
                            <AlertTriangle size={8} /> نفاد
                          </span>
                        )}
                      </div>
                      <div className={`h-1.5 w-full ${stockTrack} rounded-full overflow-hidden`}>
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${stockColor}`} 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium">الحد الأدنى: {product.minStockAlert}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    {product.expiryDate ? (
                       <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full w-fit ${isExpiringSoon ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                         <Calendar size={12} />
                         {new Date(product.expiryDate).toLocaleDateString('ar-SA')}
                       </div>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </td>
                  <td className="p-4 flex items-center gap-2">
                    <button onClick={() => openEditModal(product)} className="p-2 hover:bg-white rounded-lg text-slate-500 transition-colors"><Edit size={16} /></button>
                    {hasPermission('DELETE_PRODUCT') && (
                      <button onClick={() => setDeleteId(product.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="text-center py-10 text-slate-400">
              <Package size={48} className="mx-auto mb-2 opacity-20" />
              <p>لا توجد منتجات مطابقة</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
