import { useEffect, useState } from 'react';
import { supabase } from '../lib/supaBaseClient';

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

export function useAuthSession() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const savedLoginTime = localStorage.getItem('sabz_login_time');
        const now = Date.now();

        // If first time detecting session, save current timestamp
        if (!savedLoginTime) {
          localStorage.setItem('sabz_login_time', now.toString());
          setUser(session.user);
        } 
        // If more than 7 days (1 week) have passed, sign out automatically
        else if (now - parseInt(savedLoginTime, 10) > ONE_WEEK_MS) {
          await supabase.auth.signOut();
          localStorage.removeItem('sabz_login_time');
          setUser(null);
        } 
        // Otherwise, valid within 1 week -> auto-keep user logged in!
        else {
          setUser(session.user);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    }

    checkSession();

    // Listen for live login / logout events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        localStorage.setItem('sabz_login_time', Date.now().toString());
        setUser(session.user);
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('sabz_login_time');
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}