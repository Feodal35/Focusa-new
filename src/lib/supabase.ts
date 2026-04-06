import { createClient } from '@supabase/supabase-js';

// Fallback to your specific project URL if env var is missing
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fccvlqqcobhtdkiovpny.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if URL is valid (starts with http:// or https://)
const isValidUrl = (url: string | undefined): url is string => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

// Only initialize if we have the credentials and a valid URL, otherwise export a proxy that warns
export const supabase = (isValidUrl(supabaseUrl) && supabaseAnonKey && supabaseAnonKey !== 'your_supabase_anon_key') 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({} as any, {
      get: (_target, prop) => {
        if (prop === 'then') return undefined; // Handle potential promise-like access
        return () => {
          throw new Error('Supabase URL and Anon Key are required and must be valid. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.');
        };
      }
    });

// Helper to ensure user is authenticated anonymously
export const getUserId = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) return session.user.id;

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      if (error.message.includes('Anonymous sign-ins are disabled')) {
        // This is a configuration issue on Supabase side
        const warnMsg = 'Supabase Anonymous Sign-ins are disabled. Please enable them in your Supabase Dashboard (Authentication > Providers > Anonymous).';
        console.warn(warnMsg);
        // We throw to trigger the fallback, but we can also flag this state
        (window as any).supabaseAuthDisabled = true;
      }
      throw error;
    }
    return data.user?.id;
  } catch (error) {
    // Only log as error if it's not the "disabled" warning we already handled
    if (!(error instanceof Error && error.message.includes('Anonymous sign-ins are disabled'))) {
      console.error('Auth error:', error);
    }
    
    // Fallback to a local ID if auth fails
    let localId = localStorage.getItem('supabase_user_id');
    if (!localId) {
      localId = crypto.randomUUID();
      localStorage.setItem('supabase_user_id', localId);
    }
    return localId;
  }
};
