import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Goals from './pages/Goals';
import Decisions from './pages/Decisions';
import HistoryPage from './pages/History';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
import { LayoutDashboard, ListTodo, Trophy, BrainCircuit, LogOut, Menu, X, History, Settings as SettingsIcon, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import Logo from './components/Logo';
import { profileService } from './services/api';
import { syncManager } from './services/sync';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);
  
  // Sync state
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [queuedItems, setQueuedItems] = useState(syncManager.getQueue().length);

  useEffect(() => {
    // Fallback to your specific project URL if env var is missing
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fccvlqqcobhtdkiovpny.supabase.co';
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const geminiKey = (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : null) || import.meta.env.VITE_GEMINI_API_KEY;

    const isValidUrl = (url: string | undefined) => {
      if (!url) return false;
      try {
        const parsed = new URL(url);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    };

    if (!isValidUrl(supabaseUrl) || !supabaseAnonKey || supabaseAnonKey === 'your_supabase_anon_key' || !geminiKey) {
      setConfigError('Yapılandırma eksik. Lütfen Netlify/Ayarlar menüsünden VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY ve VITE_GEMINI_API_KEY değerlerini girin.');
      setLoading(false);
      return;
    }

    checkOnboarding();
    
    // Sync listeners
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleSyncQueued = () => setQueuedItems(syncManager.getQueue().length);
    const handleSyncStarted = () => setIsSyncing(true);
    const handleSyncCompleted = (e: any) => {
      setIsSyncing(false);
      setQueuedItems(e.detail.remaining);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('sync-queued', handleSyncQueued);
    window.addEventListener('sync-started', handleSyncStarted);
    window.addEventListener('sync-completed', handleSyncCompleted);

    // Initial sync check
    if (navigator.onLine && syncManager.getQueue().length > 0) {
      syncManager.processQueue();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('sync-queued', handleSyncQueued);
      window.removeEventListener('sync-started', handleSyncStarted);
      window.removeEventListener('sync-completed', handleSyncCompleted);
    };
  }, []);

  const checkOnboarding = async () => {
    try {
      const { data } = await profileService.getProfile() as any;
      setOnboarded(data?.onboarded || false);
    } catch (err) {
      console.error("Error checking onboarding:", err);
      setOnboarded(false);
    } finally {
      setLoading(false);
    }
  };

  const [isAuthDisabled, setIsAuthDisabled] = useState(false);

  useEffect(() => {
    const checkAuthStatus = () => {
      if ((window as any).supabaseAuthDisabled) {
        setIsAuthDisabled(true);
      }
    };
    const timer = setTimeout(checkAuthStatus, 2000); // Check after initial load
    return () => clearTimeout(timer);
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-pulse text-indigo-600 font-bold text-2xl">FocusAI...</div>
    </div>
  );

  if (configError) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-2xl w-full bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-2xl text-center space-y-8">
        <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mx-auto">
          <AlertCircle size={40} />
        </div>
        <div className="space-y-3">
          <h2 className="text-3xl font-black text-slate-900">Yapılandırma Gerekli</h2>
          <p className="text-slate-500 font-medium text-lg leading-relaxed">{configError}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <div className="space-y-4">
            <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">1. API Anahtarları</h3>
            <div className="bg-slate-50 p-5 rounded-2xl text-xs font-mono text-slate-600 space-y-2 border border-slate-100">
              <p>• Supabase projenize gidin</p>
              <p>• Project Settings &gt; API</p>
              <p>• URL ve anon key'i kopyalayın</p>
              <p>• AI Studio Ayarlar menüsüne ekleyin</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">2. Veritabanı ve Auth</h3>
            <div className="bg-slate-50 p-5 rounded-2xl text-xs font-mono text-slate-600 space-y-2 border border-slate-100">
              <p>• Supabase SQL Editor'ü açın</p>
              <p>• Proje dosyalarındaki SQL'leri çalıştırın</p>
              <p>• <b>Auth &gt; Providers &gt; Anonymous</b> aktif edin</p>
              <p>• RLS politikalarını etkinleştirin</p>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
          >
            Yapılandırmayı Tamamladım, Yenile
          </button>
        </div>
      </div>
    </div>
  );

  if (onboarded === false) {
    return <Onboarding onComplete={() => setOnboarded(true)} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Odak', icon: LayoutDashboard },
    { id: 'tasks', label: 'Görevler', icon: ListTodo },
    { id: 'goals', label: 'Hedefler', icon: Trophy },
    { id: 'decisions', label: 'Karar Ver', icon: BrainCircuit },
    { id: 'history', label: 'Geçmiş', icon: History },
    { id: 'settings', label: 'Ayarlar', icon: SettingsIcon },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'tasks': return <Tasks />;
      case 'goals': return <Goals />;
      case 'decisions': return <Decisions />;
      case 'history': return <HistoryPage />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-72 bg-white border-r border-slate-100 flex-col sticky top-0 h-screen">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-12">
            <Logo size={40} />
            <span className="text-2xl font-black text-slate-900 tracking-tight">FocusAI</span>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`
                  w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all
                  ${activeTab === item.id 
                    ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}
                `}
              >
                <item.icon size={22} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-slate-50">
          <div className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-slate-400">
            {/* Removed logout button */}
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Logo size={32} />
          <span className="text-xl font-black text-slate-900">FocusAI</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 md:pb-0 relative">
        
        {/* Auth Disabled Warning */}
        {isAuthDisabled && (
          <div className="bg-red-50 border-b border-red-100 px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle size={18} className="flex-shrink-0" />
              <p className="text-xs font-bold leading-tight">
                Supabase Anonim Girişler kapalı! Verileriniz kaydedilemeyebilir. 
                Lütfen Supabase panelinden <b>Auth &gt; Providers &gt; Anonymous</b> ayarını açın.
              </p>
            </div>
            <button 
              onClick={() => setIsAuthDisabled(false)}
              className="text-red-400 hover:text-red-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Sync Status Banner */}
        {(isOffline || isSyncing || queuedItems > 0) && (
          <div className={`absolute top-0 left-0 right-0 z-40 px-4 py-2 flex items-center justify-center gap-2 text-xs font-bold transition-colors ${
            isOffline ? 'bg-amber-100 text-amber-700' : 
            isSyncing ? 'bg-indigo-100 text-indigo-700' : 
            'bg-slate-100 text-slate-700'
          }`}>
            {isOffline ? (
              <><WifiOff size={14} /> Çevrimdışı - Değişiklikler kaydediliyor ({queuedItems})</>
            ) : isSyncing ? (
              <><RefreshCw size={14} className="animate-spin" /> Senkronize ediliyor...</>
            ) : (
              <><RefreshCw size={14} /> {queuedItems} değişiklik senkronize edilmeyi bekliyor</>
            )}
          </div>
        )}

        <div className={`p-4 md:p-12 ${(isOffline || isSyncing || queuedItems > 0) ? 'mt-8' : ''}`}>
          {renderContent()}
        </div>
      </main>

      {/* Bottom Navigation - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 flex items-center justify-around px-2 py-3 z-50 shadow-2xl">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`
              flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all
              ${activeTab === item.id 
                ? 'text-indigo-600' 
                : 'text-slate-400'}
            `}
          >
            <item.icon size={20} />
            <span className="text-[10px] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
