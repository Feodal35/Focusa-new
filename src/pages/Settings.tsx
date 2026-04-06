import { useState, useEffect } from 'react';
import { settingsService, profileService, analyticsService } from '../services/api';
import { BrainCircuit, Check, Loader2, Sparkles, User, Shield, Heart, Zap, Skull, RefreshCw, Database, Trash2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'react-hot-toast';

export default function Settings() {
  const [personality, setPersonality] = useState('sert');
  const [hardcoreMode, setHardcoreMode] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [settingsRes, profileRes] = await Promise.all([
        settingsService.getSettings(),
        profileService.getProfile()
      ]) as any[];
      
      if (settingsRes.data?.personality_type) {
        setPersonality(settingsRes.data.personality_type);
      }
      if (profileRes.data) {
        setProfile(profileRes.data);
        setHardcoreMode(!!profileRes.data.hardcore_mode);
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
      <p className="text-slate-400 font-medium">Ayarlar yükleniyor...</p>
    </div>
  );

  const personalities = [
    {
      id: 'sert',
      name: 'Sert Koç',
      description: 'Direkt, disiplinli ve tavizsiz. Bahaneleri kabul etmez.',
      icon: <Shield size={24} />,
      color: 'bg-slate-900',
      textColor: 'text-slate-900',
      borderColor: 'border-slate-900'
    },
    {
      id: 'arkadas',
      name: 'Arkadaş Gibi',
      description: 'Destekleyici, nazik ve motive edici. Yanında olduğunu hissettirir.',
      icon: <Heart size={24} />,
      color: 'bg-pink-500',
      textColor: 'text-pink-500',
      borderColor: 'border-pink-500'
    },
    {
      id: 'agresif',
      name: 'Agresif Motivatör',
      description: 'Yüksek enerjili, kışkırtıcı ve sarsıcı. Seni harekete geçirir.',
      icon: <Zap size={24} />,
      color: 'bg-orange-500',
      textColor: 'text-orange-500',
      borderColor: 'border-orange-500'
    },
    {
      id: 'dehb',
      name: 'DEHB Dostu',
      description: 'Kısa, net, görsel ve ödül odaklı. Adımları çok küçültür.',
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
          <BrainCircuit className="text-indigo-600" />
          AI Kişiliği
        </h1>
        <p className="text-slate-500 font-medium">AI asistanının seninle nasıl konuşacağını seç.</p>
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
          Seçtiğin kişilik, AI'nın sana verdiği görevlerin tonunu ve motivasyon tarzını doğrudan etkiler. İstediğin zaman değiştirebilirsin.
        </p>
      </div>

      <div className="mt-12 space-y-4">
        <header className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <Skull className="text-red-600" />
            Zor Mod (Hardcore)
          </h2>
          <p className="text-slate-500 font-medium">Bahaneleri ortadan kaldır. Kaçış yok.</p>
        </header>

        <button
          onClick={toggleHardcoreMode}
          disabled={saving}
          className={`w-full relative p-6 rounded-[2rem] border-2 transition-all text-left flex items-center gap-6 ${
            hardcoreMode 
              ? 'border-red-600 bg-red-50 shadow-xl scale-[1.02]' 
              : 'border-slate-100 bg-white hover:border-slate-200'
          }`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white ${hardcoreMode ? 'bg-red-600' : 'bg-slate-300'}`}>
            <Skull size={24} />
          </div>
          <div className="flex-1 space-y-1">
            <h3 className={`font-black text-xl ${hardcoreMode ? 'text-red-700' : 'text-slate-900'}`}>
              Hardcore Modu {hardcoreMode ? 'Aktif' : 'Kapalı'}
            </h3>
            <p className="text-slate-500 font-medium text-sm">
              Aktif olduğunda görevleri değiştiremez veya atlayamazsın. AI bahanelerini analiz eder.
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
            Veri Yönetimi
          </h2>
          <p className="text-slate-500 font-medium">İstatistiklerini senkronize et veya tüm verilerini temizle.</p>
        </header>

        <div className="grid gap-4">
          <div className="p-6 rounded-[2rem] border-2 border-slate-100 bg-white space-y-4">
            <h3 className="font-black text-lg text-slate-900 flex items-center gap-2">
              <Database size={20} className="text-indigo-600" />
              Bağlantı Durumu
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                <span className="text-sm font-bold text-slate-600">Veritabanı (Supabase)</span>
                <div className="flex items-center gap-2">
                  {import.meta.env.VITE_SUPABASE_ANON_KEY ? (
                    <span className="flex items-center gap-1 text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                      <Check size={12} /> YAPILANDIRILDI
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-black text-red-600 bg-red-50 px-2 py-1 rounded-lg">
                      <AlertCircle size={12} /> EKSİK
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                <span className="text-sm font-bold text-slate-600">AI Zekası (Gemini)</span>
                <div className="flex items-center gap-2">
                  {((typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : null) || import.meta.env.VITE_GEMINI_API_KEY) ? (
                    <span className="flex items-center gap-1 text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                      <Check size={12} /> YAPILANDIRILDI
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-black text-red-600 bg-red-50 px-2 py-1 rounded-lg">
                      <AlertCircle size={12} /> EKSİK
                    </span>
                  )}
                </div>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 font-medium leading-tight">
              * Eğer "EKSİK" görünüyorsa, Netlify panelinden Environment Variables (Ortam Değişkenleri) ayarlarını yapmanız gerekir.
            </p>
          </div>

          <button
            onClick={async () => {
              setSaving(true);
              try {
                await analyticsService.syncAnalytics();
                toast.success("Veriler senkronize edildi.");
              } catch (err) {
                console.error("Sync error:", err);
                toast.error("Senkronizasyon başarısız.");
              } finally {
                setSaving(false);
              }
            }}
            disabled={saving}
            className="w-full p-6 rounded-[2rem] border-2 border-indigo-100 bg-white text-indigo-600 font-black text-lg hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" /> : <><RefreshCw size={24} /> Verileri Senkronize Et</>}
          </button>

          <button
            onClick={() => setShowResetModal(true)}
            disabled={saving}
            className="w-full p-6 rounded-[2rem] border-2 border-red-100 bg-white text-red-600 font-black text-lg hover:bg-red-50 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" /> : <><Trash2 size={24} /> Tüm Verileri Sıfırla</>}
          </button>
        </div>
      </div>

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
              <h3 className="text-xl font-black text-slate-900">Emin misin?</h3>
              <p className="text-slate-500 text-sm font-medium">Tüm verilerin kalıcı olarak silinecek. Bu işlem geri alınamaz.</p>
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
                    toast.error("Veriler sıfırlanırken bir hata oluştu.");
                    setSaving(false);
                  }
                }}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-black transition-all hover:bg-red-700 active:scale-95"
              >
                Evet, Her Şeyi Sil
              </button>
              <button
                onClick={() => setShowResetModal(false)}
                className="w-full py-4 bg-slate-50 text-slate-600 rounded-2xl font-black transition-all hover:bg-slate-100 active:scale-95"
              >
                Vazgeç
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
