import { useState, useEffect, useRef } from 'react';
import { focusService, taskService, goalService, streakService, analyticsService, feedbackService, profileService, settingsService, overrideService, statsService } from '../services/api';
import { aiService } from '../services/aiService';
import { Target, Sparkles, CheckCircle2, Loader2, Flame, BarChart3, AlertCircle, X, Quote, Zap, Wrench, RefreshCw, Lock, Users, Trophy, UserPlus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Dashboard() {
  const { t, language } = useLanguage();
  const [focus, setFocus] = useState<any>(null);
  const [streak, setStreak] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [realtimeStats, setRealtimeStats] = useState<any>(null);
  const [weeklyAnalytics, setWeeklyAnalytics] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const generatingRef = useRef(false);
  const [genStatus, setGenStatus] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [showExcuseModal, setShowExcuseModal] = useState(false);
  const [excuseText, setExcuseText] = useState('');
  const [excuseResponse, setExcuseResponse] = useState<any>(null);
  const [checkingExcuse, setCheckingExcuse] = useState(false);
  const [completedTaskId, setCompletedTaskId] = useState<string | null>(null);
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    loadData();
    // Poll realtime stats every 20 minutes as requested (20 * 60 * 1000)
    const interval = setInterval(async () => {
      try {
        const res = await statsService.getRealtimeStats();
        if (res.data) {
          setRealtimeStats(res.data);
        }
      } catch (err) {
        console.error("Error polling realtime stats:", err);
      }
    }, 1200000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async (isManualSync = false) => {
    if (isManualSync) setSyncing(true);
    else setLoading(true);

    try {
      // Sync analytics first to ensure stats are up to date
      const syncRes = await analyticsService.syncAnalytics() as any;
      if (syncRes?.error) {
        console.warn("Analytics sync failed:", syncRes.error);
      }

      const [focusRes, streakRes, analyticsRes, profileRes, settingsRes, realtimeRes, weeklyRes] = await Promise.all([
        focusService.getLatestFocus(),
        streakService.getStreak(),
        analyticsService.getAnalytics(),
        profileService.getProfile(),
        settingsService.getSettings(),
        statsService.getRealtimeStats(),
        analyticsService.getWeeklyAnalytics()
      ]) as any[];
      
      const getLocalDateStr = (date: Date) => {
        const offset = date.getTimezoneOffset();
        const adjustedDate = new Date(date.getTime() - (offset * 60 * 1000));
        return adjustedDate.toISOString().split('T')[0];
      };

      const getWeekStart = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return getLocalDateStr(monday);
      };

      const today = getLocalDateStr(new Date());
      const latestFocus = focusRes?.data;
      const latestFocusDate = latestFocus?.created_at ? getLocalDateStr(new Date(latestFocus.created_at)) : null;

      setStreak(streakRes?.data);
      setAnalytics(analyticsRes?.data);
      setProfile(profileRes?.data);
      setSettings(settingsRes?.data);
      setRealtimeStats(realtimeRes?.data);
      
      if (weeklyRes?.data) {
        const weekStart = getWeekStart(new Date());
        const currentWeek = weeklyRes.data.find((w: any) => w.week_start === weekStart);
        setWeeklyAnalytics(currentWeek || weeklyRes.data[0] || null);
      } else {
        setWeeklyAnalytics(null);
      }

      if (latestFocus && latestFocusDate === today) {
        setFocus(latestFocus);
        if (latestFocus.task_id) {
          const tasksRes = await taskService.getTasks() as any;
          const task = tasksRes?.data?.find((t: any) => t.id === latestFocus.task_id);
          if (task?.is_started) setIsStarted(true);
        }
      } else if (profileRes?.data?.onboarded) {
        handleGenerateFocus(profileRes.data, analyticsRes?.data, settingsRes?.data);
      } else if (profileRes?.error) {
        toast.error(t('error_db_connection'));
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  const handleGenerateFocus = async (currentProfile?: any, currentAnalytics?: any, currentSettings?: any) => {
    if (generatingRef.current) return;
    generatingRef.current = true;
    setGenerating(true);
    setGenStatus(t('dash_gen_status_analyzing'));
    try {
      const [tasksRes, goalsRes, historyRes] = await Promise.all([
        taskService.getTasks(),
        goalService.getGoals(),
        focusService.getHistory()
      ]) as any[];

      const tasks = (tasksRes?.data || []).filter((t: any) => !t.is_completed);
      const goals = (goalsRes?.data || []).map((g: any) => g.title);
      const history = historyRes?.data || [];

      setGenStatus(t('dash_gen_status_ai_deciding'));
      
      // Reset any existing started task for this user to maintain single focus
      try {
        const startedTasks = (tasksRes?.data || []).filter((t: any) => t.is_started && !t.is_completed);
        if (startedTasks.length > 0) {
          await Promise.all(startedTasks.map((t: any) => taskService.updateTask(t.id, { is_started: false })));
        }
      } catch (e) {
        console.warn("Could not reset started tasks", e);
      }

      const result = await aiService.generateFocus(
        tasks, 
        goals, 
        currentProfile || profile, 
        history,
        currentAnalytics?.feedbackStats || analytics?.feedbackStats,
        currentAnalytics?.currentStreak || analytics?.currentStreak,
        currentSettings?.personality_type || settings?.personality_type,
        language
      );
      
      if (result.focus.includes("Error")) {
        throw new Error("AI odak belirleyemedi.");
      }

      // If AI suggested a new task (taskId is null), create it in the tasks table first
      let finalTaskId = result.taskId;
      
      // Check if task exists by ID or by title (to avoid duplicates)
      const existingTask = tasks.find((t: any) => 
        (finalTaskId && t.id === finalTaskId) || 
        (t.title.toLowerCase().trim() === result.focus.toLowerCase().trim())
      );

      if (!existingTask) {
        try {
          setGenStatus('Yeni görev oluşturuluyor...');
          const newTaskRes = await taskService.createTask(result.focus) as any;
          if (newTaskRes.data && newTaskRes.data.id) {
            finalTaskId = newTaskRes.data.id;
            setGenStatus('Görev başarıyla oluşturuldu!');
            console.log("Created new task from AI suggestion:", finalTaskId);
          }
        } catch (e) {
          console.error("Failed to create new task from AI suggestion", e);
        }
      } else {
        finalTaskId = existingTask.id;
      }

      // Mark the task as started in the tasks table
      const cleanFinalTaskId = (finalTaskId === 'null' || finalTaskId === 'undefined' || !finalTaskId) ? null : finalTaskId;
      
      if (cleanFinalTaskId) {
        try {
          await taskService.updateTask(cleanFinalTaskId, { is_started: true });
        } catch (e) {
          console.warn("Failed to mark task as started", e);
        }
      }

      // Handle AI suggested task deletions
      if (result.tasksToDelete && Array.isArray(result.tasksToDelete)) {
        for (const tid of result.tasksToDelete) {
          try {
            await taskService.deleteTask(tid);
            console.log(`AI deleted irrelevant task: ${tid}`);
          } catch (e) {
            console.warn(`Failed to delete task ${tid} suggested by AI`, e);
          }
        }
      }

      setGenStatus(t('dash_gen_status_saving'));
      const { data } = await focusService.saveFocus(result.focus, result.reason, cleanFinalTaskId, result.strategy, result.motivation, result.dirtyTricks, result.tools) as any;
      setFocus({ ...data, task_id: cleanFinalTaskId });
      setIsStarted(false);
    } catch (err: any) {
      console.error("Focus generation error:", err);
      setGenStatus(t('error_ai_busy'));
      toast.error(t('error_ai_focus'));
    } finally {
      generatingRef.current = false;
      setGenerating(false);
      setGenStatus('');
    }
  };

  const handleCompleteFocus = async () => {
    if (!focus) return;
    const taskId = focus.task_id || focus.taskId;
    try {
      if (taskId) {
        try {
          await taskService.updateTask(taskId, { is_completed: true });
        } catch (e) {
          console.warn("Task update failed, marking focus directly", e);
        }
      }
      
      // Always mark focus as completed in DB
      await focusService.updateFocus(focus.id, { is_completed: true });
      
      setCompletedTaskId(taskId || 'suggested');
      setShowFeedback(true);
      setFocus({ ...focus, is_completed: true });
      setIsStarted(false);
      
      // Sync analytics in background
      await analyticsService.syncAnalytics();

      // Refresh data
      const [sRes, aRes, wRes] = await Promise.all([
        streakService.getStreak(),
        analyticsService.getAnalytics(),
        analyticsService.getWeeklyAnalytics()
      ]) as any[];
      setStreak(sRes.data);
      setAnalytics(aRes.data);
      setWeeklyAnalytics(wRes.data?.[0] || null);
    } catch (err) {
      console.error("Error completing focus:", err);
    }
  };

  const handleStartFocus = async () => {
    if (!focus) return;
    
    let currentTaskId = focus.task_id;
    
    try {
      if (currentTaskId) {
        try {
          const res = await taskService.updateTask(currentTaskId, { is_started: true }) as any;
          if (!res.data) throw new Error("Task update failed");
        } catch (err: any) {
          // If task not found (deleted), recreate it
          if (err.response?.status === 404 || err.message?.includes('not found') || err.message?.includes('Task update failed')) {
            console.log("Task not found or update failed, recreating...");
            const newTaskRes = await taskService.createTask(focus.focus_text) as any;
            if (!newTaskRes.data) throw new Error("Task creation failed");
            currentTaskId = newTaskRes.data.id;
            
            // Update daily_focus with new task_id
            await focusService.updateFocus(focus.id, { task_id: currentTaskId });
            
            // Mark new task as started
            await taskService.updateTask(currentTaskId, { is_started: true });
            
            // Update local state
            setFocus({ ...focus, task_id: currentTaskId });
          } else {
            throw err;
          }
        }
      } else {
        // No task_id at all, create one
        const newTaskRes = await taskService.createTask(focus.focus_text) as any;
        if (!newTaskRes.data) throw new Error("Task creation failed");
        currentTaskId = newTaskRes.data.id;
        
        // Update focus and task in parallel
        await Promise.all([
          focusService.updateFocus(focus.id, { task_id: currentTaskId }),
          taskService.updateTask(currentTaskId, { is_started: true })
        ]);
        
        setFocus({ ...focus, task_id: currentTaskId });
      }
      
      setIsStarted(true);
    } catch (err) {
      console.error("Error starting focus:", err);
      toast.error(t('error_start_focus'));
    }
  };

  const handleExcuseCheck = async () => {
    if (!excuseText.trim()) return;
    setCheckingExcuse(true);
    try {
      const res = await aiService.checkExcuse(excuseText, language) as any;
      setExcuseResponse(res.data);
    } catch (err) {
      console.error("Error checking excuse:", err);
    } finally {
      setCheckingExcuse(false);
    }
  };

  const handleSkipFocus = async () => {
    if (profile?.hardcore_mode) return; // Hardcore mode prevents skipping
    setShowExcuseModal(true);
  };

  const confirmSkipFocus = async () => {
    if (!focus) return;
    try {
      if (focus.task_id) {
        await taskService.updateTask(focus.task_id, { is_completed: false, is_started: false });
      }
      await focusService.updateFocus(focus.id, { is_completed: false });
      setFocus(null);
      setIsStarted(false);
      setShowExcuseModal(false);
      setExcuseText('');
      setExcuseResponse(null);

      // Sync analytics in background
      await analyticsService.syncAnalytics();

      // Refresh data
      const [sRes, aRes, wRes] = await Promise.all([
        streakService.getStreak(),
        analyticsService.getAnalytics(),
        analyticsService.getWeeklyAnalytics()
      ]) as any[];
      setStreak(sRes.data);
      setAnalytics(aRes.data);
      setWeeklyAnalytics(wRes.data?.[0] || null);
    } catch (err) {
      console.error("Error skipping focus:", err);
    }
  };

  const handleOverrideFocus = async () => {
    if (profile?.hardcore_mode) return; // Hardcore mode prevents override
    if (!focus) return;
    try {
      // If the current focus was a task and it was started, reset its started status
      if (focus.task_id && isStarted) {
        await taskService.updateTask(focus.task_id, { is_started: false });
      }
      await overrideService.saveOverride(focus.focus_text, "User requested change");
      setShowOverrideModal(false);
      handleGenerateFocus();
    } catch (err) {
      console.error("Error overriding focus:", err);
    }
  };

  const handleFeedback = async (difficulty: string) => {
    if (completedTaskId) {
      await feedbackService.saveFeedback(completedTaskId, difficulty);
    }
    setShowFeedback(false);
    setCompletedTaskId(null);
    
    // Sync and refresh analytics for AI learning
    await analyticsService.syncAnalytics();
    const aRes = await analyticsService.getAnalytics() as any;
    setAnalytics(aRes.data);
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
      <p className="text-slate-400 font-medium animate-pulse text-center">{t('common_loading')}</p>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6 md:space-y-8 py-4 px-4 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">{t('dash_title')}</h1>
            <button 
              onClick={() => loadData(true)}
              disabled={syncing}
              className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all mt-1"
              title={t('dash_sync_button')}
            >
              <RefreshCw size={20} className={syncing ? 'animate-spin' : ''} />
            </button>
          </div>
          <p className="text-slate-500 font-medium text-sm md:text-lg">{t('dash_subtitle')}</p>
        </div>
        <div className="flex flex-col gap-3 bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm self-start md:self-center min-w-[240px]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-200">
              {analytics?.level || 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('dash_level')}</p>
              <p className="text-sm font-bold text-slate-900 truncate">
                {
                  (analytics?.level || 1) === 1 ? 'Focus Novice' : 
                  (analytics?.level || 1) === 2 ? 'Focus Apprentice' :
                  (analytics?.level || 1) === 3 ? 'Focus Adept' :
                  (analytics?.level || 1) === 4 ? 'Focus Specialist' :
                  (analytics?.level || 1) === 5 ? 'Focus Professional' :
                  (analytics?.level || 1) === 6 ? 'Focus Expert' :
                  (analytics?.level || 1) === 7 ? 'Focus Master' :
                  (analytics?.level || 1) === 8 ? 'Focus Grandmaster' :
                  (analytics?.level || 1) === 9 ? 'Focus Legend' : 'Focus God'
                }
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <span>XP: {analytics?.experience || 0}</span>
              <span>
                {
                  (analytics?.level || 1) === 1 ? '100' :
                  (analytics?.level || 1) === 2 ? '250' :
                  (analytics?.level || 1) === 3 ? '500' :
                  (analytics?.level || 1) === 4 ? '1000' :
                  (analytics?.level || 1) === 5 ? '2000' :
                  (analytics?.level || 1) === 6 ? '4000' :
                  (analytics?.level || 1) === 7 ? '8000' :
                  (analytics?.level || 1) === 8 ? '15000' :
                  (analytics?.level || 1) === 9 ? '30000' : 'MAX'
                } XP
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ 
                  width: `${Math.min(100, ((analytics?.experience || 0) / (
                    (analytics?.level || 1) === 1 ? 100 :
                    (analytics?.level || 1) === 2 ? 250 :
                    (analytics?.level || 1) === 3 ? 500 :
                    (analytics?.level || 1) === 4 ? 1000 :
                    (analytics?.level || 1) === 5 ? 2000 :
                    (analytics?.level || 1) === 6 ? 4000 :
                    (analytics?.level || 1) === 7 ? 8000 :
                    (analytics?.level || 1) === 8 ? 15000 :
                    (analytics?.level || 1) === 9 ? 30000 : 30000
                  )) * 100)}%` 
                }}
                className="h-full bg-indigo-600 rounded-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reminder Banner */}
      {focus && !focus.is_completed && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center gap-3 text-amber-700">
            <AlertCircle size={20} className="flex-shrink-0" />
            <p className="text-sm font-bold">{t('dash_not_completed_banner')}</p>
          </div>
          {(analytics?.currentStreak || 0) > 0 && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-700">
              <Flame size={20} className="flex-shrink-0 animate-pulse" />
              <p className="text-sm font-bold">
                {t('dash_streak_reset_warning')}
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* Analytics Section */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <div className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-50 rounded-xl md:rounded-2xl flex items-center justify-center text-orange-500 flex-shrink-0">
            <Flame size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{t('dash_streak')}</p>
            <p className="text-lg md:text-xl font-black text-slate-900 truncate">{analytics?.current_streak || streak?.current_streak || 0} {t('dash_days_count')}</p>
          </div>
        </div>
        <div className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-50 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-500 flex-shrink-0">
            <BarChart3 size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{t('dash_total')}</p>
            <p className="text-lg md:text-xl font-black text-slate-900 truncate">{analytics?.total_completed || 0}</p>
          </div>
        </div>
        <div className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-3 md:gap-4 col-span-2 lg:col-span-1">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-green-50 rounded-xl md:rounded-2xl flex items-center justify-center text-green-500 flex-shrink-0">
            <CheckCircle2 size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{t('dash_this_week')}</p>
            <p className="text-lg md:text-xl font-black text-slate-900 truncate">{analytics?.weekly_completed || 0}</p>
          </div>
        </div>
      </div>

      {/* Realtime Pressure & Weekly Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {realtimeStats && (analytics?.level || 1) >= 4 ? (
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-[2rem] border border-slate-700 shadow-xl text-white">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">{language === 'tr' ? 'Canlı Baskı' : 'Live Pressure'}</h3>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-3xl font-black">{realtimeStats.active_users}</p>
                <p className="text-sm font-medium text-slate-400">{t('dash_active_users_msg')}</p>
              </div>
              <div className="h-px w-full bg-slate-700/50"></div>
              <div>
                <p className="text-3xl font-black text-green-400">%{realtimeStats.completion_rate}</p>
                <p className="text-sm font-medium text-slate-400">{t('dash_completion_rate_msg')}</p>
              </div>
            </div>
          </div>
        ) : (analytics?.level || 1) < 4 && (
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm">
              <Lock size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900">{language === 'tr' ? 'Canlı İstatistikler Kilitli' : 'Live Stats Locked'}</p>
              <p className="text-xs font-bold text-slate-400">{language === 'tr' ? 'Level 4 olunca açılır' : 'Unlocks at Level 4'}</p>
            </div>
          </div>
        )}

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-indigo-100/50 transition-colors duration-500"></div>
          
          <div className="flex items-center justify-between mb-6 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-4 bg-indigo-600 rounded-full"></div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">{t('dash_weekly_progress')}</h3>
            </div>
            <button 
              onClick={() => loadData(true)}
              className="p-1.5 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
              title={t('dash_sync_button')}
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="flex items-end gap-2 h-28 mb-6 relative z-10 px-1">
            {(weeklyAnalytics?.chart_data || Array(7).fill({ status: 'pending', day: '' })).map((day: any, i: number) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar">
                <div className="relative w-full flex flex-col justify-end h-full">
                  {/* Background track */}
                  <div className="absolute inset-0 bg-slate-50 rounded-full w-full opacity-50"></div>
                  
                  {/* Actual bar */}
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ 
                      height: day.status === 'completed' ? '100%' : day.status === 'missed' ? '25%' : '8%' 
                    }}
                    transition={{ type: "spring", stiffness: 100, damping: 15, delay: i * 0.05 }}
                    className={`relative w-full rounded-full transition-all duration-300 shadow-sm ${
                      day.status === 'completed' 
                        ? 'bg-gradient-to-t from-green-500 to-green-400' 
                        : day.status === 'missed' 
                          ? 'bg-gradient-to-t from-red-400 to-red-300' 
                          : 'bg-slate-200'
                    }`}
                  >
                    {day.status === 'completed' && (
                      <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white/50 rounded-full"></div>
                    )}
                  </motion.div>
                </div>
                <span className={`text-[9px] font-black uppercase tracking-tighter ${
                  day.status === 'completed' ? 'text-green-600' : 
                  day.status === 'missed' ? 'text-red-400' : 'text-slate-400'
                }`}>
                  {day.day || ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i]}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 relative z-10">
            <div className="bg-green-50/50 p-3 rounded-2xl border border-green-100/50 flex flex-col items-center justify-center transition-colors hover:bg-green-50">
              <span className="text-[9px] font-black text-green-600/60 uppercase tracking-widest mb-0.5">{t('dash_success_label')}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-green-600">{weeklyAnalytics?.completed_days || 0}</span>
                <span className="text-[10px] font-bold text-green-600/40">{t('dash_days_label')}</span>
              </div>
            </div>
            <div className="bg-red-50/50 p-3 rounded-2xl border border-red-100/50 flex flex-col items-center justify-center transition-colors hover:bg-red-50">
              <span className="text-[9px] font-black text-red-600/60 uppercase tracking-widest mb-0.5">{t('dash_missed_label')}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-red-500">{weeklyAnalytics?.missed_days || 0}</span>
                <span className="text-[10px] font-bold text-red-500/40">{t('dash_days_label')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social System (Progressive) */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">{t('social_title')}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Level 5+</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Friend Invite (Level 5+) */}
          {(analytics?.level || 1) >= 5 ? (
            <button className="p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all flex flex-col items-center text-center space-y-3 group">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform">
                <UserPlus size={24} />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900">{t('social_invite_button')}</p>
                <p className="text-xs font-medium text-slate-500">{language === 'tr' ? 'Birlikte odaklanın' : 'Focus together'}</p>
              </div>
            </button>
          ) : (
            <div className="p-6 rounded-3xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center text-center space-y-3 opacity-60">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm">
                <Lock size={24} />
              </div>
              <div>
                <p className="text-sm font-black text-slate-400">{t('social_friends_locked')}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('social_friends_unlock')}</p>
              </div>
            </div>
          )}

          {/* Challenges (Level 7+) */}
          {(analytics?.level || 1) >= 7 ? (
            <button className="p-6 rounded-3xl bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 transition-all flex flex-col items-center text-center space-y-3 group">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform">
                <Trophy size={24} />
              </div>
              <div>
                <p className="text-sm font-black text-indigo-900">{t('social_challenge_button')}</p>
                <p className="text-xs font-medium text-indigo-600">{t('social_active_challenges')}: 0</p>
              </div>
            </button>
          ) : (
            <div className="p-6 rounded-3xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center text-center space-y-3 opacity-60">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm">
                <Lock size={24} />
              </div>
              <div>
                <p className="text-sm font-black text-slate-400">{t('social_challenges_locked')}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('social_challenges_unlock')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6 md:space-y-8">
        {focus ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-indigo-100 p-6 md:p-10 border border-indigo-50 relative overflow-hidden"
          >
            <div className="absolute -top-12 -right-12 p-4 opacity-[0.03] hidden md:block">
              <Target size={240} className="text-indigo-600" />
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] md:text-xs font-bold mb-4 md:mb-6 uppercase tracking-wider">
                <Sparkles size={14} />
                {t('dash_ai_suggestion')}
              </div>

              <h2 className="text-2xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-4 md:mb-6 leading-tight">
                {focus.focus_text}
              </h2>

              <div className="space-y-3 md:space-y-4 bg-slate-50/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-100">
                <h3 className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-widest">{t('dash_why_this')}</h3>
                <p className="text-slate-600 text-base md:text-xl font-medium leading-relaxed italic">
                  "{focus.reason}"
                </p>
              </div>

              {focus.strategy && (
                <div className="mt-4 space-y-3 md:space-y-4 bg-indigo-50/30 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-indigo-100/50">
                  <h3 className="text-[10px] md:text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                    <Sparkles size={12} /> {t('dash_how_to')}
                  </h3>
                  <p className="text-indigo-900 text-sm md:text-lg font-bold leading-relaxed whitespace-pre-line">
                    {focus.strategy}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {focus.motivation && (
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 p-5 rounded-3xl border border-orange-100">
                    <h3 className="text-[10px] font-black text-orange-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                      <Quote size={12} /> {t('dash_daily_motivation')}
                    </h3>
                    <p className="text-orange-900 text-sm md:text-base font-bold italic leading-relaxed">
                      "{focus.motivation}"
                    </p>
                  </div>
                )}

                {focus.dirty_tricks && (
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-5 rounded-3xl border border-slate-700 shadow-xl">
                    <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                      <Zap size={12} className="fill-indigo-400" /> {t('dash_critical_shortcut')}
                    </h3>
                    <p className="text-white text-sm md:text-base font-bold leading-relaxed">
                      {focus.dirty_tricks}
                    </p>
                  </div>
                )}
              </div>

              {focus.tools && Array.isArray(focus.tools) && focus.tools.length > 0 && (
                <div className="mt-6 p-5 bg-white border border-slate-100 rounded-3xl shadow-sm">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                    <Wrench size={12} /> {t('dash_suggested_tools')}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {focus.tools.map((tool: string, idx: number) => (
                      <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold border border-slate-200">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 md:mt-10 flex flex-col sm:flex-row gap-3 md:gap-4">
                {focus.is_completed ? (
                  <div className="flex-1 flex flex-col gap-3">
                    <div className="bg-green-50 text-green-600 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 border-2 border-green-100">
                      <CheckCircle2 size={24} />
                      {t('dash_completed_title')}
                    </div>
                    <button
                      onClick={() => handleGenerateFocus()}
                      disabled={generating}
                      className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      {generating ? <Loader2 className="animate-spin" size={16} /> : <><Sparkles size={16} /> {t('dash_new_focus_button')}</>}
                    </button>
                  </div>
                ) : (
                  <>
                    {!isStarted ? (
                      <button
                        onClick={handleStartFocus}
                        className="flex-[2] bg-slate-900 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg hover:bg-slate-800 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95"
                      >
                        <Sparkles size={20} className="md:w-6 md:h-6" />
                        {t('dash_start_button')}
                      </button>
                    ) : (
                      <button
                        onClick={handleCompleteFocus}
                        className="flex-[2] bg-indigo-600 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-3 active:scale-95"
                      >
                        <CheckCircle2 size={20} className="md:w-6 md:h-6" />
                        {t('dash_complete_button')}
                      </button>
                    )}
                    
                    {!profile?.hardcore_mode ? (
                      <>
                        {/* Level 1: No skipping allowed, must complete or change. Level 2: Skip allowed only after start. */}
                        {(analytics?.level || 1) === 1 ? (
                          <button
                            onClick={() => setShowOverrideModal(true)}
                            disabled={generating}
                            className="flex-1 px-4 py-4 md:py-5 rounded-xl md:rounded-2xl border-2 border-slate-100 text-slate-400 font-bold text-sm md:text-base hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                          >
                            {generating ? <Loader2 className="animate-spin" size={18} /> : <><RefreshCw size={18} /> {t('dash_change')}</>}
                          </button>
                        ) : (analytics?.level || 1) === 2 ? (
                          <>
                            {!isStarted ? (
                              <button
                                onClick={() => setShowOverrideModal(true)}
                                disabled={generating}
                                className="flex-1 px-4 py-4 md:py-5 rounded-xl md:rounded-2xl border-2 border-slate-100 text-slate-400 font-bold text-sm md:text-base hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                              >
                                {generating ? <Loader2 className="animate-spin" size={18} /> : <><RefreshCw size={18} /> {t('dash_change')}</>}
                              </button>
                            ) : (
                              <button
                                onClick={handleSkipFocus}
                                disabled={generating}
                                className="flex-1 px-4 py-4 md:py-5 rounded-xl md:rounded-2xl border-2 border-slate-100 text-slate-400 font-bold text-sm md:text-base hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                              >
                                {t('dash_didnt_do')}
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            <button
                              onClick={handleSkipFocus}
                              disabled={generating}
                              className="flex-1 px-4 py-4 md:py-5 rounded-xl md:rounded-2xl border-2 border-slate-100 text-slate-400 font-bold text-sm md:text-base hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                            >
                              {t('dash_didnt_do')}
                            </button>
                            <button
                              onClick={() => setShowOverrideModal(true)}
                              disabled={generating}
                              className="flex-1 px-4 py-4 md:py-5 rounded-xl md:rounded-2xl border-2 border-slate-100 text-slate-400 font-bold text-sm md:text-base hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                            >
                              {generating ? <Loader2 className="animate-spin" size={18} /> : <><RefreshCw size={18} /> {t('dash_change')}</>}
                            </button>
                          </>
                        )}
                      </>
                    ) : (
                      <div className="flex-1 px-4 py-4 md:py-5 rounded-xl md:rounded-2xl bg-red-50 border border-red-100 text-red-600 font-bold text-xs md:text-sm flex items-center justify-center text-center">
                        {t('dash_hard_mode_active_msg')}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ) : generating ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-indigo-100 p-12 md:p-20 border border-indigo-50 flex flex-col items-center justify-center text-center space-y-6"
          >
            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600 animate-bounce">
              <Sparkles size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">{t('dash_setting_focus_title')}</h2>
              <p className="text-slate-500 font-medium max-w-xs mx-auto">
                {genStatus || t('dash_ai_analyzing_msg')}
              </p>
            </div>
            <Loader2 className="animate-spin text-indigo-600" size={32} />
          </motion.div>
        ) : (
          <div className="text-center p-8 md:p-16 bg-white rounded-[2rem] md:rounded-[2.5rem] border-2 border-dashed border-slate-200 shadow-sm">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-inner">
              <Target className="text-slate-300 md:w-8 md:h-8" size={28} />
            </div>
            <h3 className="text-xl md:text-2xl font-black text-slate-900">{t('dash_ai_turn_title')}</h3>
            <p className="text-slate-500 mt-2 md:mt-3 mb-8 md:mb-10 text-sm md:text-lg max-w-sm mx-auto">
              {t('dash_ai_turn_msg')}
            </p>
            <button
              onClick={() => handleGenerateFocus()}
              disabled={generating}
              className="w-full sm:w-auto bg-indigo-600 text-white px-8 md:px-10 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 mx-auto active:scale-95 disabled:opacity-50"
            >
              <Sparkles size={20} className="md:w-6 md:h-6" /> 
              {t('dash_set_my_focus_button')}
            </button>
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showOverrideModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-10 max-w-sm w-full shadow-2xl text-center space-y-6 md:space-y-8"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 bg-amber-50 text-amber-500 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto">
                <AlertCircle size={32} className="md:w-10 md:h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-black text-slate-900">{t('dash_are_you_sure')}</h3>
                <p className="text-slate-500 text-sm md:text-base font-medium">{t('dash_override_msg')}</p>
              </div>
              <div className="grid gap-2 md:gap-3">
                <button
                  onClick={handleOverrideFocus}
                  className="w-full py-3 md:py-4 bg-slate-900 text-white rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:bg-slate-800 active:scale-95"
                >
                  {t('dash_yes_change')}
                </button>
                <button
                  onClick={() => setShowOverrideModal(false)}
                  className="w-full py-3 md:py-4 bg-slate-50 text-slate-600 rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:bg-slate-100 active:scale-95"
                >
                  {t('common_cancel')}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showExcuseModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-10 max-w-md w-full shadow-2xl text-center space-y-6"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 bg-red-50 text-red-500 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto">
                <AlertCircle size={32} className="md:w-10 md:h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-black text-slate-900">{t('dash_why_didnt_do')}</h3>
                <p className="text-slate-500 text-sm md:text-base font-medium">
                  {(analytics?.level || 1) < 3 
                    ? t('dash_are_you_sure') 
                    : t('dash_be_honest_msg')}
                </p>
              </div>
              
              {(analytics?.level || 1) >= 3 && (
                <textarea
                  value={excuseText}
                  onChange={(e) => setExcuseText(e.target.value)}
                  placeholder={t('dash_write_real_reason')}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-slate-900 font-medium focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none h-24"
                />
              )}

              {excuseResponse && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-2xl text-sm font-bold ${excuseResponse.is_excuse ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}
                >
                  {excuseResponse.message}
                </motion.div>
              )}

              <div className="grid gap-2 md:gap-3">
                {((analytics?.level || 1) < 6) ? (
                  <button
                    onClick={confirmSkipFocus}
                    className="w-full py-3 md:py-4 bg-red-600 text-white rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:bg-red-700 active:scale-95"
                  >
                    {t('dash_skip_anyway')}
                  </button>
                ) : !excuseResponse ? (
                  <button
                    onClick={handleExcuseCheck}
                    disabled={checkingExcuse || !excuseText.trim()}
                    className="w-full py-3 md:py-4 bg-slate-900 text-white rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:bg-slate-800 active:scale-95 disabled:opacity-50"
                  >
                    {checkingExcuse ? <Loader2 className="animate-spin mx-auto" size={20} /> : t('dash_face_it')}
                  </button>
                ) : (
                  <button
                    onClick={confirmSkipFocus}
                    className="w-full py-3 md:py-4 bg-red-600 text-white rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:bg-red-700 active:scale-95"
                  >
                    {t('dash_skip_anyway')}
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowExcuseModal(false);
                    setExcuseResponse(null);
                    setExcuseText('');
                  }}
                  className="w-full py-3 md:py-4 bg-slate-50 text-slate-600 rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:bg-slate-100 active:scale-95"
                >
                  {t('dash_go_back_do_it')}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showFeedback && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-10 max-w-sm w-full shadow-2xl text-center space-y-6 md:space-y-8"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 bg-green-50 text-green-500 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto">
                <CheckCircle2 size={32} className="md:w-10 md:h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-black text-slate-900">{t('dash_great_job')}</h3>
                <p className="text-slate-500 text-sm md:text-base font-medium">{t('dash_how_was_task')}</p>
              </div>
              <div className="grid gap-2 md:gap-3">
                {[
                  { id: 'easy', label: t('dash_easy'), color: 'bg-green-50 text-green-600' },
                  { id: 'normal', label: t('dash_normal'), color: 'bg-indigo-50 text-indigo-600' },
                  { id: 'hard', label: t('dash_hard'), color: 'bg-red-50 text-red-600' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleFeedback(opt.id)}
                    className={`w-full py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-sm md:text-base transition-all hover:scale-[1.02] active:scale-95 ${opt.color}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setShowFeedback(false)}
                className="text-slate-400 font-bold text-xs md:text-sm hover:text-slate-600"
              >
                {t('dash_skip')}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
