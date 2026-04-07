import { useState, useEffect } from 'react';
import { settingsService, profileService, analyticsService } from '../services/api';
import { BrainCircuit, Check, Loader2, Sparkles, User, Shield, Heart, Zap, Skull, RefreshCw, Database, Trash2, AlertCircle, Languages, X, ArrowRight, Lock, Copy, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-hot-toast';
import { useLanguage } from '../contexts/LanguageContext';
import Logo from '../components/Logo';

export default function Settings() {
  const { language, setLanguage, t } = useLanguage();
  const [personality, setPersonality] = useState('sert');
  const [hardcoreMode, setHardcoreMode] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [settingsRes, profileRes, analyticsRes] = await Promise.all([
        settingsService.getSettings(),
        profileService.getProfile(),
        analyticsService.getAnalytics()
      ]) as any[];
      
      if (settingsRes.data?.personality_type) {
        setPersonality(settingsRes.data.personality_type);
      }
      if (profileRes.data) {
        setProfile(profileRes.data);
        setHardcoreMode(!!profileRes.data.hardcore_mode);
      }
      if (analyticsRes.data) {
        setAnalytics(analyticsRes.data);
      }
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePersonality = async (type: string) => {
    setSaving(true);
    try {
      await settingsService.saveSettings(type);
      setPersonality(type);
    } catch (err) {
      console.error("Error saving settings:", err);
    } finally {
      setSaving(false);
    }
  };

  const toggleHardcoreMode = async () => {
    if (!profile) return;
    setSaving(true);
    const newValue = !hardcoreMode;
    try {
      await profileService.saveProfile({
        daily_time: profile.daily_time,
        struggle: profile.struggle,
        onboarded: profile.onboarded,
        hardcore_mode: newValue
      });
      setHardcoreMode(newValue);
      setProfile({ ...profile, hardcore_mode: newValue });
    } catch (err) {
      console.error("Error saving hardcore mode:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
      <p className="text-slate-400 font-medium">{t('common_loading')}</p>
    </div>
  );

  const languages = [
    { id: 'tr', name: 'Türkçe', flag: '🇹🇷' },
    { id: 'en', name: 'English', flag: '🇺🇸' },
    { id: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { id: 'es', name: 'Español', flag: '🇪🇸' },
  ];

  const personalities = [
    {
      id: 'sert',
      name: t('pers_hard_coach'),
      description: language === 'tr' ? 'Direkt, disiplinli ve tavizsiz. Bahaneleri kabul etmez.' : 'Direct, disciplined and uncompromising. Accepts no excuses.',
      icon: <Shield size={24} />,
      color: 'bg-slate-900',
      textColor: 'text-slate-900',
      borderColor: 'border-slate-900'
    },
    {
      id: 'arkadas',
      name: t('pers_friend'),
      description: language === 'tr' ? 'Destekleyici, nazik ve motive edici. Yanında olduğunu hissettirir.' : 'Supportive, kind and motivating. Makes you feel accompanied.',
      icon: <Heart size={24} />,
      color: 'bg-pink-500',
      textColor: 'text-pink-500',
      borderColor: 'border-pink-500'
    },
    {
      id: 'agresif',
      name: t('pers_aggressive'),
      description: language === 'tr' ? 'Yüksek enerjili, kışkırtıcı ve sarsıcı. Seni harekete geçirir.' : 'High energy, provocative and shocking. Gets you moving.',
      icon: <Zap size={24} />,
      color: 'bg-orange-500',
      textColor: 'text-orange-500',
      borderColor: 'border-orange-500'
    },
    {
      id: 'dehb',
      name: t('pers_adhd'),
      description: language === 'tr' ? 'Kısa, net, görsel ve ödül odaklı. Adımları çok küçültür.' : 'Short, clear, visual and reward-oriented. Breaks steps down.',
      icon: <Sparkles size={24} />,
      color: 'bg-teal-500',
      textColor: 'text-teal-500',
      borderColor: 'border-teal-500'
    }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-4">
      <header className="space-y-2">
        <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
          <Languages className="text-indigo-600" />
          {t('settings_language')}
        </h1>
        <p className="text-slate-500 font-medium">{t('settings_language_subtitle')}</p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {languages.map((lang) => (
          <button
            key={lang.id}
            onClick={() => setLanguage(lang.id as any)}
            className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
              language === lang.id 
                ? 'border-indigo-600 bg-indigo-50 text-indigo-600 scale-[1.05] shadow-lg' 
                : 'border-slate-100 bg-white hover:border-slate-200 text-slate-600'
            }`}
          >
            <span className="text-2xl">{lang.flag}</span>
            <span className="font-bold text-sm">{lang.name}</span>
          </button>
        ))}
      </div>

      <header className="space-y-2 pt-4">
        <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
          <BrainCircuit className="text-indigo-600" />
          {t('settings_personality')}
        </h1>
        <p className="text-slate-500 font-medium">{t('settings_personality_subtitle')}</p>
      </header>

      <div className="grid gap-4">
        {personalities.map((p) => (
          <button
            key={p.id}
            onClick={() => handleSavePersonality(p.id)}
            disabled={saving}
            className={`relative p-6 rounded-[2rem] border-2 transition-all text-left flex items-center gap-6 ${
              personality === p.id 
                ? `${p.borderColor} bg-white shadow-xl scale-[1.02]` 
                : 'border-slate-100 bg-white hover:border-slate-200'
            }`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white ${p.color}`}>
              {p.icon}
            </div>
            <div className="flex-1 space-y-1">
              <h3 className={`font-black text-xl ${personality === p.id ? p.textColor : 'text-slate-900'}`}>
                {p.name}
              </h3>
              <p className="text-slate-500 font-medium text-sm">{p.description}</p>
            </div>
            {personality === p.id && (
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${p.color}`}>
                <Check size={18} />
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="bg-indigo-50 p-6 rounded-[2rem] border border-indigo-100 flex items-start gap-4">
        <Sparkles className="text-indigo-600 flex-shrink-0 mt-1" size={20} />
        <p className="text-indigo-700 text-sm font-medium leading-relaxed">
          {t('settings_personality_footer')}
        </p>
      </div>

      <div className="mt-12 space-y-4">
        <header className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <Skull className="text-red-600" />
            {t('settings_hardcore')}
          </h2>
          <p className="text-slate-500 font-medium">{t('settings_hardcore_subtitle')}</p>
        </header>

        <button
          onClick={() => {
            if ((analytics?.level || 1) < 5) {
              toast.error(language === 'tr' ? 'Hardcore mode için Level 5 olmalısın!' : 'You must be Level 5 for Hardcore mode!');
              return;
            }
            toggleHardcoreMode();
          }}
          disabled={saving}
          className={`w-full relative p-6 rounded-[2rem] border-2 transition-all text-left flex items-center gap-6 ${
            hardcoreMode 
              ? 'border-red-600 bg-red-50 shadow-xl scale-[1.02]' 
              : 'border-slate-100 bg-white hover:border-slate-200'
          } ${(analytics?.level || 1) < 5 ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white ${hardcoreMode ? 'bg-red-600' : 'bg-slate-300'}`}>
            { (analytics?.level || 1) < 5 ? <Lock size={24} /> : <Skull size={24} /> }
          </div>
          <div className="flex-1 space-y-1">
            <h3 className={`font-black text-xl ${hardcoreMode ? 'text-red-700' : 'text-slate-900'}`}>
              {t('settings_hardcore')} {hardcoreMode ? t('settings_hardcore_active') : t('settings_hardcore_off')}
              {(analytics?.level || 1) < 5 && <span className="ml-2 text-xs text-slate-400 font-bold uppercase tracking-widest">(Level 5+)</span>}
            </h3>
            <p className="text-slate-500 font-medium text-sm">
              {t('settings_hardcore_desc')}
            </p>
          </div>
          <div className={`w-12 h-6 rounded-full transition-colors relative ${hardcoreMode ? 'bg-red-600' : 'bg-slate-200'}`}>
            <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${hardcoreMode ? 'right-1' : 'left-1'}`} />
          </div>
        </button>
      </div>

      <div className="mt-12 pt-8 border-t border-slate-100 space-y-6">
        <header className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <Database className="text-slate-400" />
            {t('settings_data')}
          </h2>
          <p className="text-slate-500 font-medium">{t('settings_data_subtitle')}</p>
        </header>

        <div className="grid gap-4">
          <button
            onClick={async () => {
              setSaving(true);
              try {
                await analyticsService.syncAnalytics();
                toast.success(t('dash_sync_button') + " " + (language === 'tr' ? 'tamamlandı' : 'completed'));
              } catch (err) {
                console.error("Sync error:", err);
                toast.error(t('dash_sync_button') + " " + (language === 'tr' ? 'başarısız' : 'failed'));
              } finally {
                setSaving(false);
              }
            }}
            disabled={saving}
            className="w-full p-6 rounded-[2rem] border-2 border-indigo-100 bg-white text-indigo-600 font-black text-lg hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" /> : <><RefreshCw size={24} /> {t('settings_sync')}</>}
          </button>

          <button
            onClick={() => setShowResetModal(true)}
            disabled={saving}
            className="w-full p-6 rounded-[2rem] border-2 border-red-100 bg-white text-red-600 font-black text-lg hover:bg-red-50 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" /> : <><Trash2 size={24} /> {t('settings_reset')}</>}
          </button>
        </div>
      </div>

      {/* Branding Section */}
      <div className="mt-12 pt-8 border-t border-slate-100 space-y-6">
        <header className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <ImageIcon className="text-indigo-600" />
            {t('settings_branding')}
          </h2>
          <p className="text-slate-500 font-medium">{t('settings_branding_subtitle')}</p>
        </header>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center gap-8">
          <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
            <Logo size={120} />
          </div>
          
          <div className="w-full space-y-4 text-center">
            <p className="text-slate-500 text-sm font-medium">
              {t('settings_branding_desc')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {
                  const svgCode = `<svg width="512" height="512" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="logo-grad-main" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
    <filter id="logo-glow-main" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <circle cx="50" cy="50" r="42" stroke="url(#logo-grad-main)" stroke-width="4" stroke-dasharray="8 4" opacity="0.3" />
  <circle cx="50" cy="50" r="32" stroke="url(#logo-grad-main)" stroke-width="6" filter="url(#logo-glow-main)" />
  <path d="M38 35 H62 V45 H48 V55 H60 V65 H48 V75 H38 V35 Z" fill="white" fill-opacity="0.9" />
  <circle cx="62" cy="35" r="3" fill="#06b6d4" />
  <circle cx="60" cy="55" r="3" fill="#06b6d4" />
  <circle cx="60" cy="65" r="3" fill="#4f46e5" />
  <circle cx="50" cy="50" r="2" fill="#4f46e5" />
</svg>`;
                  navigator.clipboard.writeText(svgCode);
                  toast.success(language === 'tr' ? 'SVG kodu kopyalandı!' : 'SVG code copied!');
                }}
                className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
              >
                <Copy size={18} />
                {t('settings_copy_svg')}
              </button>
              
              <a 
                href="/logo.svg" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95"
              >
                <ImageIcon size={18} />
                {language === 'tr' ? 'SVG Dosyasını Aç' : 'Open SVG File'}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Section */}
      <div className="mt-12 pt-8 border-t border-slate-100 space-y-6">
        <header className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <Shield className="text-slate-400" />
            {t('settings_legal')}
          </h2>
        </header>

        <div className="grid gap-3">
          <button 
            onClick={() => setShowPrivacyModal(true)}
            className="w-full p-4 rounded-2xl bg-slate-50 text-slate-600 font-bold text-sm hover:bg-slate-100 transition-all text-left flex items-center justify-between"
          >
            {t('settings_privacy_policy')}
            <ArrowRight size={16} />
          </button>
          <button 
            onClick={() => setShowTermsModal(true)}
            className="w-full p-4 rounded-2xl bg-slate-50 text-slate-600 font-bold text-sm hover:bg-slate-100 transition-all text-left flex items-center justify-between"
          >
            {t('settings_terms_of_service')}
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="text-center pt-4">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
            {t('settings_version')} 1.0.0
          </p>
        </div>
      </div>

      {/* Legal Modals */}
      <AnimatePresence>
        {showPrivacyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl space-y-6 my-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-slate-900">{t('settings_privacy_policy')}</h3>
                <button onClick={() => setShowPrivacyModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              <div className="prose prose-slate max-h-[60vh] overflow-y-auto pr-4 text-sm text-slate-600 font-medium leading-relaxed space-y-4">
                <p><strong>FocusAI</strong> values your privacy. This policy explains how we handle your data.</p>
                <p>1. <strong>Data Collection:</strong> We collect anonymous usage data to improve the AI's focus suggestions. No personal identity is stored unless you explicitly provide it.</p>
                <p>2. <strong>AI Processing:</strong> Your tasks and goals are processed by Google's Gemini AI to provide personalized focus recommendations.</p>
                <p>3. <strong>Storage:</strong> Data is stored locally on your device and optionally synced with our secure database for cross-device access.</p>
                <p>4. <strong>Your Rights:</strong> You can reset and delete all your data at any time from the settings menu.</p>
                <p>For support: support@focusai.app</p>
              </div>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black transition-all hover:bg-slate-800 active:scale-95"
              >
                {t('onboarding_continue')}
              </button>
            </motion.div>
          </div>
        )}

        {showTermsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl space-y-6 my-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-slate-900">{t('settings_terms_of_service')}</h3>
                <button onClick={() => setShowTermsModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              <div className="prose prose-slate max-h-[60vh] overflow-y-auto pr-4 text-sm text-slate-600 font-medium leading-relaxed space-y-4">
                <p>By using <strong>FocusAI</strong>, you agree to these terms:</p>
                <p>1. <strong>Purpose:</strong> FocusAI is a productivity tool. The AI suggestions are for guidance only.</p>
                <p>2. <strong>Responsibility:</strong> You are responsible for the tasks you choose to perform. FocusAI is not liable for any outcomes of your decisions.</p>
                <p>3. <strong>Usage:</strong> You agree not to use the app for any illegal or harmful activities.</p>
                <p>4. <strong>Changes:</strong> We may update these terms at any time. Continued use of the app constitutes acceptance of the new terms.</p>
              </div>
              <button
                onClick={() => setShowTermsModal(false)}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black transition-all hover:bg-slate-800 active:scale-95"
              >
                {t('onboarding_continue')}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl text-center space-y-6"
          >
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto">
              <Trash2 size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900">{t('settings_reset_confirm_title')}</h3>
              <p className="text-slate-500 text-sm font-medium">{t('settings_reset_confirm_desc')}</p>
            </div>
            <div className="grid gap-3">
              <button
                onClick={async () => {
                  setShowResetModal(false);
                  setSaving(true);
                  try {
                    const res = await analyticsService.resetData();
                    if (res.error) throw res.error;
                    
                    localStorage.clear();
                    window.location.href = '/';
                  } catch (err) {
                    console.error("Reset error:", err);
                    toast.error(t('common_error'));
                    setSaving(false);
                  }
                }}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-black transition-all hover:bg-red-700 active:scale-95"
              >
                {t('settings_reset_confirm_button')}
              </button>
              <button
                onClick={() => setShowResetModal(false)}
                className="w-full py-4 bg-slate-50 text-slate-600 rounded-2xl font-black transition-all hover:bg-slate-100 active:scale-95"
              >
                {t('common_cancel')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
