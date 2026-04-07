import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { decisionService } from '../services/api';
import { aiService } from '../services/aiService';
import { HelpCircle, Send, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Decisions() {
  const { t, language } = useLanguage();
  const [question, setQuestion] = useState('');
  const [decisions, setDecisions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    loadDecisions();
  }, []);

  const loadDecisions = async () => {
    try {
      const { data } = await decisionService.getDecisions() as any;
      setDecisions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    try {
      const result = await aiService.makeDecision(question, language);
      const { data } = await decisionService.saveDecision(question, result.answer) as any;
      setDecisions([data, ...decisions]);
      setQuestion('');
    } catch (err) {
      console.error(err);
    } finally {
      setAsking(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">{t('decisions_title')}</h1>
        <p className="text-slate-500">{t('decisions_subtitle')}</p>
      </header>

      <form onSubmit={handleAsk} className="relative">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t('decisions_placeholder')}
          className="w-full px-6 py-6 rounded-3xl border-2 border-slate-100 focus:border-indigo-500 outline-none transition-all min-h-[120px] shadow-sm text-lg"
        />
        <button
          type="submit"
          disabled={asking || !question.trim()}
          className="absolute bottom-4 right-4 bg-indigo-600 text-white p-3 rounded-2xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:hover:bg-indigo-600"
        >
          {asking ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
        </button>
      </form>

      <div className="space-y-6">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{t('decisions_previous_title')}</h2>
        <AnimatePresence mode="popLayout">
          {decisions.map((d) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4"
            >
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 flex-shrink-0">
                  <HelpCircle size={18} />
                </div>
                <p className="font-semibold text-slate-800">{d.question}</p>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 flex-shrink-0">
                  <MessageSquare size={18} />
                </div>
                <p className="text-indigo-900 font-medium bg-indigo-50/50 p-3 rounded-xl flex-1">
                  {d.answer}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {decisions.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            {t('decisions_empty_msg')}
          </div>
        )}
      </div>
    </div>
  );
}
