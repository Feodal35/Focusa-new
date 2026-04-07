import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { goalService } from '../services/api';
import { Plus, Trophy, Loader2, Star, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Goals() {
  const { t, language } = useLanguage();
  const [goals, setGoals] = useState<any[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [priority, setPriority] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const { data } = await goalService.getGoals() as any;
      setGoals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const { data } = await goalService.createGoal(newTitle, priority) as any;
      setGoals([data, ...goals]);
      setNewTitle('');
      setPriority(1);
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await goalService.deleteGoal(id);
      setGoals(goals.filter(g => g.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 md:space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{t('goals_title')}</h1>
        <p className="text-sm md:text-base text-slate-500">{t('goals_subtitle')}</p>
      </header>

      <form onSubmit={handleAddGoal} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <div>
          <label className="block text-xs md:text-sm font-medium text-slate-700 mb-1">{t('goals_label_title')}</label>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t('goals_placeholder')}
            className="w-full px-4 py-2 md:py-3 rounded-lg md:rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 text-sm md:text-base"
          />
        </div>
        <div>
          <label className="block text-xs md:text-sm font-medium text-slate-700 mb-1">{t('goals_priority_label')}</label>
          <input
            type="range"
            min="1"
            max="10"
            value={priority}
            onChange={(e) => setPriority(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-[10px] md:text-xs text-slate-400 mt-1">
            <span>{t('goals_low')}</span>
            <span className="font-bold text-indigo-600">{t('goals_level')} {priority}</span>
            <span>{t('goals_high')}</span>
          </div>
        </div>
        <button
          type="submit"
          disabled={adding}
          className="w-full bg-indigo-600 text-white py-3 md:py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 text-sm md:text-base"
        >
          {adding ? <Loader2 className="animate-spin" size={20} /> : <><Plus size={20} /> {t('goals_add_button')}</>}
        </button>
      </form>

      <div className="grid gap-3 md:gap-4 relative min-h-[100px]">
        {loading && (
          <div className="absolute inset-0 bg-slate-50/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-3xl">
            <Loader2 className="animate-spin text-indigo-600" size={32} />
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {goals.map((goal) => (
            <motion.div
              key={goal.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center gap-3 md:gap-4 p-4 md:p-5 rounded-2xl bg-white border border-slate-100 shadow-sm group"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 flex-shrink-0">
                <Trophy size={20} className="md:w-6 md:h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900 text-sm md:text-base truncate">{goal.title}</h3>
                <div className="flex items-center gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      className={i < Math.ceil(goal.priority / 2) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}
                    />
                  ))}
                </div>
              </div>
              <button
                onClick={() => deleteGoal(goal.id)}
                className="text-slate-300 hover:text-red-500 md:opacity-0 md:group-hover:opacity-100 transition-all p-2"
              >
                <Trash2 size={18} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {goals.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            {t('goals_empty_msg')}
          </div>
        )}
      </div>
    </div>
  );
}
