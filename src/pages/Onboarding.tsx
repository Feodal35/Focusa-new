import { useState } from 'react';
import { profileService, goalService } from '../services/api';
import { Target, Clock, AlertCircle, ArrowRight, CheckCircle2, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const { t, language, setLanguage } = useLanguage();
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>([]);
  const [currentGoal, setCurrentGoal] = useState('');
  const [dailyTime, setDailyTime] = useState(2);
  const [struggle, setStruggle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddGoal = () => {
    if (currentGoal.trim()) {
      setGoals([...goals, currentGoal.trim()]);
      setCurrentGoal('');
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      // Save goals
      await Promise.all(goals.map(g => goalService.createGoal(g, 5)));
      // Save profile
      await profileService.saveProfile({
        daily_time: dailyTime,
        struggle,
        onboarded: true
      });
      onComplete();
    } catch (err) {
      console.error("Onboarding error:", err);
      alert(t('onboarding_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-6">
      <div className="max-w-xl w-full bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl p-6 md:p-12 border border-indigo-50 relative overflow-hidden">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 md:h-2 bg-slate-100">
          <motion.div 
            className="h-full bg-indigo-600"
            initial={{ width: '0%' }}
            animate={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 md:space-y-8"
            >
              <div className="space-y-3 md:space-y-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-50 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-600">
                  <Globe size={24} className="md:w-8 md:h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{t('onboarding_lang_title')}</h1>
                <p className="text-sm md:text-base text-slate-500 font-medium">{t('onboarding_lang_subtitle')}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'tr', label: 'Türkçe' },
                  { id: 'en', label: 'English' },
                  { id: 'de', label: 'Deutsch' },
                  { id: 'es', label: 'Español' }
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id as any)}
                    className={`
                      p-4 rounded-2xl border-2 font-bold transition-all
                      ${language === lang.id 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-600' 
                        : 'border-slate-100 hover:border-indigo-200 bg-white text-slate-600'}
                    `}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(1)}
                className="w-full bg-slate-900 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all"
              >
                {t('onboarding_continue')} <ArrowRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 md:space-y-8"
            >
              <div className="space-y-3 md:space-y-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-50 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-600">
                  <Target size={24} className="md:w-8 md:h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{t('onboarding_goals_title')}</h1>
                <p className="text-sm md:text-base text-slate-500 font-medium">{t('onboarding_goals_subtitle')}</p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={currentGoal}
                    onChange={(e) => setCurrentGoal(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddGoal()}
                    placeholder={t('onboarding_goals_placeholder')}
                    className="flex-1 px-4 py-3 md:px-6 md:py-4 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none font-medium text-sm md:text-base"
                  />
                  <button 
                    onClick={handleAddGoal}
                    className="bg-indigo-600 text-white px-6 py-3 md:py-0 rounded-xl md:rounded-2xl font-bold hover:bg-indigo-700 transition-all text-sm md:text-base"
                  >
                    {t('onboarding_goals_add')}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {goals.map((g, i) => (
                    <span key={i} className="px-3 py-1.5 md:px-4 md:py-2 bg-indigo-50 text-indigo-600 rounded-lg md:rounded-xl text-xs md:text-sm font-bold flex items-center gap-2">
                      <CheckCircle2 size={12} className="md:w-3.5 md:h-3.5" /> {g}
                    </span>
                  ))}
                </div>
              </div>

              <button
                disabled={goals.length === 0}
                onClick={() => setStep(2)}
                className="w-full bg-slate-900 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50"
              >
                {t('onboarding_continue')} <ArrowRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 md:space-y-8"
            >
              <div className="space-y-3 md:space-y-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-50 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-600">
                  <Clock size={24} className="md:w-8 md:h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{t('onboarding_time_title')}</h1>
                <p className="text-sm md:text-base text-slate-500 font-medium">{t('onboarding_time_subtitle')}</p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between px-4 py-8 md:px-8 md:py-10 bg-slate-50 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100">
                  <button 
                    onClick={() => setDailyTime(Math.max(1, dailyTime - 1))}
                    className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xl md:text-2xl font-bold text-slate-600 hover:bg-slate-100"
                  >
                    -
                  </button>
                  <div className="text-center">
                    <span className="text-4xl md:text-6xl font-black text-indigo-600">{dailyTime}</span>
                    <span className="text-xs md:text-slate-400 font-bold ml-1 md:ml-2">{t('onboarding_time_hours')}</span>
                  </div>
                  <button 
                    onClick={() => setDailyTime(Math.min(24, dailyTime + 1))}
                    className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xl md:text-2xl font-bold text-slate-600 hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={() => setStep(3)}
                className="w-full bg-slate-900 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all"
              >
                {t('onboarding_continue')} <ArrowRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 md:space-y-8"
            >
              <div className="space-y-3 md:space-y-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-50 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-600">
                  <AlertCircle size={24} className="md:w-8 md:h-8" />
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{t('onboarding_obstacle_title')}</h1>
                <p className="text-sm md:text-base text-slate-500 font-medium">{t('onboarding_obstacle_subtitle')}</p>
              </div>

              <div className="grid gap-2 md:gap-3">
                {[
                  { id: 'erteleme', label: t('onboarding_obstacle_procrastination'), desc: t('onboarding_obstacle_procrastination_desc') },
                  { id: 'cok_is', label: t('onboarding_obstacle_too_much'), desc: t('onboarding_obstacle_too_much_desc') },
                  { id: 'yonsuzluk', label: t('onboarding_obstacle_direction'), desc: t('onboarding_obstacle_direction_desc') },
                  { id: 'dehb', label: t('onboarding_obstacle_adhd'), desc: t('onboarding_obstacle_adhd_desc') },
                  { id: 'uyku', label: t('onboarding_obstacle_sleep'), desc: t('onboarding_obstacle_sleep_desc') }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setStruggle(opt.id)}
                    className={`
                      w-full p-4 md:p-6 rounded-2xl md:rounded-3xl border-2 text-left transition-all
                      ${struggle === opt.id 
                        ? 'border-indigo-600 bg-indigo-50/50' 
                        : 'border-slate-100 hover:border-indigo-200 bg-white'}
                    `}
                  >
                    <p className={`font-black text-sm md:text-base ${struggle === opt.id ? 'text-indigo-600' : 'text-slate-900'}`}>{opt.label}</p>
                    <p className="text-[10px] md:text-sm text-slate-500 font-medium mt-0.5 md:mt-1">{opt.desc}</p>
                  </button>
                ))}
              </div>

              <button
                disabled={!struggle || loading}
                onClick={handleFinish}
                className="w-full bg-indigo-600 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
              >
                {loading ? t('onboarding_preparing') : t('onboarding_start')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
