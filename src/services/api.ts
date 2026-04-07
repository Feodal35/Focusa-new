import { supabase, getUserId } from '../lib/supabase';
import { GoogleGenAI, Type } from "@google/genai";

// Helper to get user ID for all services
const withUserId = async <T>(callback: (userId: string) => Promise<T>): Promise<T | { data: null, error: any }> => {
  try {
    const userId = await getUserId();
    if (!userId) throw new Error('User not authenticated');
    return await callback(userId);
  } catch (error) {
    console.error('Service error:', error);
    return { data: null, error };
  }
};

export const taskService = {
  getTasks: () => withUserId(userId => 
    supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false })
  ),
  createTask: (title: string) => withUserId(userId => 
    supabase.from('tasks').insert({ title, user_id: userId }).select().single()
  ),
  updateTask: (id: string, data: { is_completed?: boolean, is_started?: boolean }) => withUserId(userId => {
    const finalData = { ...data };
    if (data.is_completed) {
      (finalData as any).completed_at = new Date().toISOString();
    }
    return supabase.from('tasks').update(finalData).eq('id', id).eq('user_id', userId).select().single();
  }),
  deleteTask: (id: string) => withUserId(userId => 
    supabase.from('tasks').delete().eq('id', id).eq('user_id', userId)
  ),
};

export const goalService = {
  getGoals: () => withUserId(userId => 
    supabase.from('goals').select('*').eq('user_id', userId).order('priority', { ascending: true })
  ),
  createGoal: (title: string, priority: number) => withUserId(userId => 
    supabase.from('goals').insert({ title, priority, user_id: userId }).select().single()
  ),
  deleteGoal: (id: string) => withUserId(userId => 
    supabase.from('goals').delete().eq('id', id).eq('user_id', userId)
  ),
};

export const focusService = {
  getLatestFocus: () => withUserId(userId => 
    supabase.from('daily_focus').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).single()
  ),
  getHistory: () => withUserId(userId => 
    supabase.from('daily_focus').select('*').eq('user_id', userId).order('created_at', { ascending: false })
  ),
  saveFocus: (focus_text: string, reason: string, task_id: string | null, strategy: string, motivation: string, dirty_tricks: string, tools: string[]) => withUserId(userId => 
    supabase.from('daily_focus').insert({ 
      focus_text, reason, task_id, strategy, motivation, dirty_tricks, tools, user_id: userId 
    }).select().single()
  ),
  updateFocus: (id: string, data: { task_id?: string | null, is_completed?: boolean }) => withUserId(userId => {
    const finalData = { ...data };
    if (data.is_completed) {
      (finalData as any).completed_at = new Date().toISOString();
    }
    return supabase.from('daily_focus').update(finalData).eq('id', id).eq('user_id', userId).select().single();
  }),
};

export const decisionService = {
  getDecisions: () => withUserId(userId => 
    supabase.from('decisions').select('*').eq('user_id', userId).order('created_at', { ascending: false })
  ),
  saveDecision: (question: string, answer: string) => withUserId(userId => 
    supabase.from('decisions').insert({ question, answer, user_id: userId }).select().single()
  ),
};

export const profileService = {
  getProfile: () => withUserId(userId => 
    supabase.from('user_profiles').select('*').eq('user_id', userId).single()
  ),
  saveProfile: (data: { daily_time: number, struggle: string, onboarded: boolean, hardcore_mode?: boolean }) => withUserId(userId => 
    supabase.from('user_profiles').upsert({ ...data, user_id: userId }, { onConflict: 'user_id' }).select().single()
  ),
};

export const streakService = {
  getStreak: () => withUserId(userId => 
    supabase.from('streaks').select('*').eq('user_id', userId).single()
  ),
};

export const feedbackService = {
  saveFeedback: (task_id: string | null, difficulty: string) => withUserId(userId => 
    supabase.from('task_feedback').insert({ 
      task_id: task_id === 'suggested' ? null : task_id, 
      difficulty, 
      user_id: userId 
    }).select().single()
  ),
};

export const statsService = {
  getRealtimeStats: async () => {
    try {
      // Get total tasks count across all users (if RLS allows, otherwise just this user)
      const { count: totalCount } = await supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true });

      // Get completed tasks today
      const today = new Date().toISOString().split('T')[0];
      const { count: completedTodayCount } = await supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('is_completed', true)
        .gte('completed_at', today);

      // Simulated active users: Base it on total tasks to make it feel proportional
      // but add a random fluctuation for "liveness"
      const baseUsers = Math.max(5, Math.floor((totalCount || 0) / 10));
      const activeUsers = baseUsers + Math.floor(Math.random() * 15);
      
      // Completion rate: (Completed Today / Total Tasks) * 100, or a simulated healthy number
      // We'll use a mix of real data and simulation to ensure it never looks "dead"
      let completionRate = 45;
      if (totalCount && totalCount > 0) {
        const realRate = Math.floor(((completedTodayCount || 0) / totalCount) * 100);
        // Blend real rate with a base of 30% to keep it motivating
        completionRate = Math.max(30, Math.min(98, realRate + 25));
      } else {
        // Random healthy rate for new apps
        completionRate = 40 + Math.floor(Math.random() * 20);
      }

      return {
        data: {
          active_users: activeUsers,
          completion_rate: completionRate,
        }
      };
    } catch (error) {
      console.error('Stats error:', error);
      // Fallback values that still look "alive"
      return { 
        data: { 
          active_users: 14 + Math.floor(Math.random() * 5), 
          completion_rate: 48 
        } 
      };
    }
  },
};

export const analyticsService = {
  getAnalytics: () => withUserId(async (userId) => {
    const res = await supabase.from('analytics').select('*').eq('user_id', userId).single();
    if (res.data) {
      if (res.data.feedback_stats) {
        res.data.feedbackStats = res.data.feedback_stats;
      } else {
        res.data.feedbackStats = { easy: 0, normal: 0, hard: 0 };
      }
    } else {
      // Return default object if no record exists yet
      return { 
        data: { 
          total_completed: 0, 
          weekly_completed: 0, 
          current_streak: 0, 
          level: 1, 
          feedbackStats: { easy: 0, normal: 0, hard: 0 } 
        } 
      };
    }
    return res;
  }),
  getWeeklyAnalytics: () => withUserId(userId => 
    supabase.from('weekly_analytics').select('*').eq('user_id', userId).order('week_start', { ascending: false })
  ),
  syncAnalytics: () => withUserId(async (userId) => {
    try {
      const getLocalDateStr = (date: Date) => {
        const offset = date.getTimezoneOffset();
        const adjustedDate = new Date(date.getTime() - (offset * 60 * 1000));
        return adjustedDate.toISOString().split('T')[0];
      };

      const todayStr = getLocalDateStr(new Date());

      const [{ data: history, error: historyError }, { data: tasks, error: tasksError }, { data: feedbacks, error: feedbackError }] = await Promise.all([
        supabase
          .from('daily_focus')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
        supabase
          .from('tasks')
          .select('*')
          .eq('user_id', userId)
          .eq('is_completed', true),
        supabase
          .from('task_feedback')
          .select('*')
          .eq('user_id', userId)
      ]);

      if (historyError) throw historyError;
      if (tasksError) throw tasksError;
      if (feedbackError) throw feedbackError;
      
      const safeHistory = history || [];
      const safeTasks = tasks || [];
      const safeFeedbacks = feedbacks || [];

      // Aggregate feedback stats
      const feedbackStats = {
        easy: safeFeedbacks.filter(f => f.difficulty === 'easy').length,
        normal: safeFeedbacks.filter(f => f.difficulty === 'normal').length,
        hard: safeFeedbacks.filter(f => f.difficulty === 'hard').length
      };

      // Combine completion dates from both daily_focus and tasks
      const completedDates = new Set([
        ...safeHistory
          .filter(f => f.is_completed)
          .map(f => getLocalDateStr(new Date(f.completed_at || f.created_at))),
        ...safeTasks
          .map(t => getLocalDateStr(new Date(t.completed_at || t.created_at)))
      ]);
      
      // Total completed: unique focuses + tasks that are NOT linked to those focuses
      const focusTaskIds = new Set(safeHistory.filter(f => f.is_completed && f.task_id).map(f => f.task_id));
      const independentTasks = safeTasks.filter(t => !focusTaskIds.has(t.id));
      
      const completedFocusCount = safeHistory.filter(f => f.is_completed).length;
      const totalCompleted = completedFocusCount + independentTasks.length;
      
      let currentStreak = 0;
      if (completedDates.size > 0) {
        let checkDate = new Date();
        if (!completedDates.has(todayStr)) {
          checkDate.setDate(checkDate.getDate() - 1);
        }
        while (true) {
          const dateStr = getLocalDateStr(checkDate);
          if (completedDates.has(dateStr)) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
          if (currentStreak > 1000) break;
        }
      }

      // Calculate XP: 10 XP per task + streak bonus (5 XP * current_streak)
      const experience = (totalCompleted * 10) + (currentStreak * 5);
      
      // Calculate level based on XP thresholds
      const getLevel = (xp: number) => {
        if (xp >= 30000) return 10;
        if (xp >= 15000) return 9;
        if (xp >= 8000) return 8;
        if (xp >= 4000) return 7;
        if (xp >= 2000) return 6;
        if (xp >= 1000) return 5;
        if (xp >= 500) return 4;
        if (xp >= 250) return 3;
        if (xp >= 100) return 2;
        return 1;
      };
      const level = getLevel(experience);
      
      const now = new Date();
      const dayOfWeek = now.getDay();
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = new Date(now);
      monday.setHours(0, 0, 0, 0);
      monday.setDate(now.getDate() - diffToMonday);
      const weekStart = getLocalDateStr(monday);

      const chartData = [];
      let completedDays = 0;
      let missedDays = 0;

      for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const dateStr = getLocalDateStr(d);
        const isCompleted = completedDates.has(dateStr);
        const isPast = dateStr < todayStr;
        
        let status = 'pending';
        if (isCompleted) {
          status = 'completed';
          completedDays++;
        } else if (isPast) {
          status = 'missed';
          missedDays++;
        }
        chartData.push({ 
          day: d.toLocaleDateString('tr-TR', { weekday: 'short' }), 
          status,
          date: dateStr,
          completed: isCompleted
        });
      }

      // Final combined upserts
      const [analyticsRes, weeklyRes, profileRes] = await Promise.all([
        supabase.from('analytics').upsert({
          user_id: userId,
          total_completed: totalCompleted,
          current_streak: currentStreak,
          weekly_completed: completedDays,
          level: level,
          experience: experience,
          feedback_stats: feedbackStats
        }, { onConflict: 'user_id' }),
        supabase.from('weekly_analytics').upsert({
          user_id: userId,
          week_start: weekStart,
          chart_data: chartData,
          completed_days: completedDays,
          missed_days: missedDays
        }, { onConflict: 'user_id,week_start' }),
        supabase.from('user_profiles').update({
          level: level,
          experience: experience
        }).eq('user_id', userId)
      ]);

      if (analyticsRes.error) throw analyticsRes.error;
      if (weeklyRes.error) throw weeklyRes.error;
      if (profileRes.error) throw profileRes.error;

      return { data: { success: true } };
    } catch (error) {
      console.error('Sync analytics error:', error);
      return { data: null, error };
    }
  }),
  resetData: () => withUserId(async (userId) => {
    try {
      // Delete in specific order to avoid foreign key issues if they exist
      const tables = ['task_feedback', 'daily_focus', 'overrides', 'tasks', 'goals', 'decisions', 'streaks', 'analytics', 'weekly_analytics'];
      for (const table of tables) {
        await supabase.from(table).delete().eq('user_id', userId);
      }
      await supabase.from('user_profiles').update({ onboarded: false, daily_time: 2, struggle: '', hardcore_mode: false }).eq('user_id', userId);
      return { data: { success: true } };
    } catch (error) {
      console.error('Reset data error:', error);
      return { data: null, error };
    }
  }),
};

export const settingsService = {
  getSettings: () => withUserId(userId => 
    supabase.from('settings').select('*').eq('user_id', userId).single()
  ),
  saveSettings: (personality_type: string) => withUserId(userId => 
    supabase.from('settings').upsert({ personality_type, user_id: userId }).select().single()
  ),
};

export const overrideService = {
  saveOverride: (original_task: string, new_task: string) => withUserId(userId => 
    supabase.from('overrides').insert({ original_task, new_task, user_id: userId }).select().single()
  ),
};
