import React, { useState, useEffect } from 'react';
import { Card, Button, Input, ConfirmModal } from '../components/GlassUI';
import { CheckCircle, Circle, Plus, Calendar, Clock, AlertCircle, Trash2 } from 'lucide-react';
import { db } from '../services/mockDb';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: 'HIGH' | 'NORMAL' | 'LOW';
  dueTime: string;
}

export const Tasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setTasks(db.getTasks());
  }, []);

  const toggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if(task) {
      const updated = { ...task, completed: !task.completed };
      db.updateTask(updated);
      setTasks(db.getTasks());
    }
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      text: newTask,
      completed: false,
      priority: 'NORMAL',
      dueTime: 'اليوم'
    };
    db.addTask(task);
    setTasks(db.getTasks());
    setNewTask('');
  };

  const deleteTask = (id: string) => {
    setPendingDeleteId(id);
    setIsConfirmOpen(true);
  };

  const executeDelete = () => {
    if (pendingDeleteId) {
      db.deleteTask(pendingDeleteId);
      setTasks(db.getTasks());
    }
    setIsConfirmOpen(false);
    setPendingDeleteId(null);
  };

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'HIGH': return 'text-red-500 bg-red-50';
      case 'NORMAL': return 'text-blue-500 bg-blue-50';
      case 'LOW': return 'text-slate-500 bg-slate-50';
      default: return 'text-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      <ConfirmModal 
        isOpen={isConfirmOpen}
        title="حذف المهمة"
        message="هل أنت متأكد من حذف هذه المهمة؟"
        onConfirm={executeDelete}
        onCancel={() => setIsConfirmOpen(false)}
        variant="danger"
      />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">المهام اليومية</h1>
          <p className="text-slate-500">متابعة الأنشطة والأولويات للفريق</p>
        </div>
        <div className="flex gap-2 text-sm font-bold bg-white/50 p-1 rounded-xl">
           <div className="px-4 py-2 bg-white rounded-lg shadow-sm text-blue-600">قائمة المهام</div>
           <div className="px-4 py-2 text-slate-500">التقويم</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats */}
        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-none">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-blue-100 mb-1">المهام المنجزة</p>
              <h2 className="text-4xl font-black">{tasks.filter(t => t.completed).length}/{tasks.length}</h2>
            </div>
            <div className="p-3 bg-white/20 rounded-2xl"><CheckCircle size={28}/></div>
          </div>
          <div className="mt-4 w-full bg-black/20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-500" 
              style={{ width: `${tasks.length > 0 ? (tasks.filter(t => t.completed).length / tasks.length) * 100 : 0}%` }}
            />
          </div>
        </Card>

        {/* Task List */}
        <Card className="md:col-span-2 min-h-[500px]">
          <form onSubmit={addTask} className="flex gap-4 mb-8">
            <Input 
              value={newTask} 
              onChange={e => setNewTask(e.target.value)}
              placeholder="أضف مهمة جديدة..." 
              className="flex-1"
            />
            <Button type="submit" variant="primary" icon={<Plus size={20}/>}>إضافة</Button>
          </form>

          <div className="space-y-3">
            {tasks.map(task => (
              <div 
                key={task.id} 
                className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${task.completed ? 'bg-slate-50 border-slate-100 opacity-70' : 'bg-white border-slate-100 hover:border-blue-200 hover:shadow-md'}`}
              >
                <div className="flex items-center gap-4">
                  <button onClick={() => toggleTask(task.id)} className={`transition-colors ${task.completed ? 'text-green-500' : 'text-slate-300 hover:text-blue-500'}`}>
                    {task.completed ? <CheckCircle size={24} /> : <Circle size={24} />}
                  </button>
                  <span className={`font-bold text-lg ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {task.text}
                  </span>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                    {task.priority === 'HIGH' ? 'عاجل' : (task.priority === 'NORMAL' ? 'عادي' : 'منخفض')}
                  </span>
                  <div className="flex items-center gap-1 text-slate-400 text-xs font-bold">
                    <Clock size={14} />
                    {task.dueTime}
                  </div>
                  <button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-red-500 p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
               <div className="text-center py-20 text-slate-400">
                 <CheckCircle size={48} className="mx-auto mb-4 opacity-20"/>
                 <p>لا توجد مهام اليوم، استمتع بوقتك!</p>
               </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};