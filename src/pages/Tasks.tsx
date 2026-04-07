import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { taskService } from '../services/api';
import { Plus, Trash2, CheckCircle, Circle, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Tasks() {
  const { t, language } = useLanguage();
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await taskService.getTasks() as any;
      const data = res.data || [];
      // Sort: Uncompleted first, then by created_at desc
      const sortedTasks = [...data].sort((a, b) => {
        if (a.is_completed === b.is_completed) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return a.is_completed ? 1 : -1;
      });
      setTasks(sortedTasks);
    } catch (err) {
      console.error("Error loading tasks:", err);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const { data } = await taskService.createTask(newTitle) as any;
      setTasks([data, ...tasks]);
      setNewTitle('');
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const toggleTask = async (task: any) => {
    try {
      const { data } = await taskService.updateTask(task.id, { is_completed: !task.is_completed }) as any;
      setTasks(tasks.map(t => t.id === task.id ? data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await taskService.deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t('tasks_title')}</h1>
          <p className="text-slate-500">{t('tasks_subtitle')}</p>
        </div>
        <button 
          onClick={loadTasks}
          className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm"
          title={t('dash_sync_button')}
        >
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </header>

      <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder={t('tasks_placeholder')}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm md:text-base"
        />
        <button
          type="submit"
          disabled={adding || loading}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 text-sm md:text-base disabled:opacity-50"
        >
          {adding ? <Loader2 className="animate-spin" size={20} /> : <><Plus size={20} /> {t('tasks_add_button')}</>}
        </button>
      </form>

      <div className="space-y-3 relative min-h-[100px]">
        {loading && (
          <div className="absolute inset-0 bg-slate-50/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-3xl">
            <Loader2 className="animate-spin text-indigo-600" size={32} />
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {tasks.length === 0 && !loading && (
            <div className="text-center py-12 text-slate-400 font-medium">
              {t('tasks_empty_msg')}
            </div>
          )}
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`flex items-center gap-3 md:gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm group transition-all ${task.is_completed ? 'opacity-60' : ''}`}
            >
              <button
                onClick={() => toggleTask(task)}
                className={`flex-shrink-0 transition-colors ${task.is_completed ? 'text-green-500' : 'text-slate-300 hover:text-indigo-500'}`}
              >
                {task.is_completed ? <CheckCircle size={22} className="md:w-6 md:h-6" /> : <Circle size={22} className="md:w-6 md:h-6" />}
              </button>

              <div className="flex-1 flex flex-col">
                <span className={`font-medium text-slate-700 text-sm md:text-base ${task.is_completed ? 'line-through text-slate-400' : ''}`}>
                  {task.title}
                </span>
                {task.is_started && !task.is_completed && (
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">{t('tasks_started_label')}</span>
                )}
              </div>

              <button
                onClick={() => deleteTask(task.id)}
                className="text-slate-300 hover:text-red-500 md:opacity-0 md:group-hover:opacity-100 transition-all p-1"
              >
                <Trash2 size={18} className="md:w-5 md:h-5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {tasks.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            {t('tasks_empty_msg')}
          </div>
        )}
      </div>
    </div>
  );
}
