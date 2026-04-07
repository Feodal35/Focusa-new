import { useState, useEffect } from 'react';
import { focusService, analyticsService } from '../services/api';
import { History, Calendar, CheckCircle2, XCircle, Loader2, Sparkles, BrainCircuit, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function HistoryPage() {
  const { t, language } = useLanguage();
  const [history, setHistory] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async (isManual = false) => {
    if (isManual) setSyncing(true);
    else setLoading(true);
    
    try {
      // Sync analytics first to ensure stats are up to date
      await analyticsService.syncAnalytics();
      
      const [hRes, aRes] = await Promise.all([
        focusService.getHistory(),
        analyticsService.getAnalytics()
      ]) as any[];
      setHistory(hRes.data || []);
      setAnalytics(aRes.data);
    } catch (err) {
      console.error("Error loading history data:", err);
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
      <p className="text-slate-400 font-medium">{t('common_loading')}</p>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <header className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <History className="text-indigo-600" />
            {t('nav_history')}
          </h1>
          <button 
            onClick={() => loadData(true)}
            disabled={syncing}
            className="p-2 text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-50"
            title={t('dash_sync_button')}
          >
            <RefreshCw className={syncing ? "animate-spin" : ""} size={20} />
          </button>
        </div>
        <p className="text-slate-500 font-medium">{t('history_subtitle')}</p>
      </header>

      {/* AI Learning Status */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-10 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <BrainCircuit size={120} />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <h2 className="text-xl font-black">{t('history_ai_learning_title')}</h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('history_found_easy')}</p>
              <p className="text-2xl font-black">{analytics?.feedbackStats?.easy || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('history_found_normal')}</p>
              <p className="text-2xl font-black">{analytics?.feedbackStats?.normal || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('history_found_hard')}</p>
              <p className="text-2xl font-black">{analytics?.feedbackStats?.hard || 0}</p>
            </div>
          </div>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-sm font-medium text-slate-300 italic">
              {t('history_ai_msg_prefix')} {analytics?.feedbackStats?.easy > 3 ? t('history_ai_msg_too_easy') : t('history_ai_msg_balanced')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {history.length > 0 ? (
          history.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-start gap-6 hover:shadow-md transition-shadow"
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${item.is_completed ? 'bg-green-50 text-green-500' : 'bg-slate-50 text-slate-300'}`}>
                {item.is_completed ? <CheckCircle2 size={28} /> : <Calendar size={28} />}
              </div>
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    {new Date(item.created_at).toLocaleDateString(language === 'tr' ? 'tr-TR' : (language === 'en' ? 'en-US' : (language === 'de' ? 'de-DE' : 'es-ES')), { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                  {item.is_completed ? (
                    <span className="text-[10px] font-black bg-green-100 text-green-600 px-2 py-1 rounded-md uppercase tracking-tighter">{t('history_completed_label')}</span>
                  ) : (
                    <span className="text-[10px] font-black bg-slate-100 text-slate-400 px-2 py-1 rounded-md uppercase tracking-tighter">{t('history_skipped_label')}</span>
                  )}
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">{item.focus_text}</h3>
                <p className="text-slate-500 font-medium italic">"{item.reason}"</p>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
            <p className="text-slate-400 font-bold">{t('history_empty_msg')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
