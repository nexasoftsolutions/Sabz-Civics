import { supabase } from '../lib/supaBaseClient';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

const SESSION_DURATION_MS = 3 * 60 * 60 * 1000;
const LEGACY_LOGIN_TIME_KEY = 'sabz_login_time';
const loginTimeKey = (userId) => `sabz_login_time:${userId}`;

export function useAuthSession() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let timeoutId;
    let activeUserId;
    let expirationInProgress = false;

    const clearTimer = () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    const expireSession = async () => {
      if (expirationInProgress) return;
      expirationInProgress = true;
      clearTimer();

      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Unable to sign out expired session:', error.message);
      }

      if (activeUserId) {
        localStorage.removeItem(loginTimeKey(activeUserId));
      }
      localStorage.removeItem(LEGACY_LOGIN_TIME_KEY);
      activeUserId = undefined;
      setUser(null);
      setLoading(false);
      navigate('/', { replace: true });
    };

    const scheduleExpiration = (signedInAt) => {
      clearTimer();
      const remainingTime =
        signedInAt + SESSION_DURATION_MS - Date.now();

      if (remainingTime <= 0) {
        timeoutId = window.setTimeout(() => {
          void expireSession();
        }, 0);
        return;
      }

      timeoutId = window.setTimeout(() => {
        void expireSession();
      }, remainingTime);
    };

    const initializeSession = (session) => {
      if (!session?.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      const { id: userId, last_sign_in_at: lastSignInAt } = session.user;
      activeUserId = userId;
      const storedLoginTime = Number(
        localStorage.getItem(loginTimeKey(userId)) ||
          localStorage.getItem(LEGACY_LOGIN_TIME_KEY),
      );
      const providerLoginTime = Date.parse(lastSignInAt || '');
      let signedInAt =
        Number.isSafeInteger(storedLoginTime) && storedLoginTime > 0
          ? storedLoginTime
          : Number.isFinite(providerLoginTime)
            ? providerLoginTime
            : Date.now();

      if (signedInAt > Date.now()) {
        signedInAt = Date.now();
      }

      localStorage.setItem(loginTimeKey(userId), String(signedInAt));
      localStorage.removeItem(LEGACY_LOGIN_TIME_KEY);
      setUser(session.user);
      setLoading(false);
      scheduleExpiration(signedInAt);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        clearTimer();
        if (activeUserId) {
          localStorage.removeItem(loginTimeKey(activeUserId));
        }
        localStorage.removeItem(LEGACY_LOGIN_TIME_KEY);
        activeUserId = undefined;
        expirationInProgress = false;
        setUser(null);
        setLoading(false);
        navigate('/', { replace: true });
        return;
      }

      if (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') {
        if (!session?.user) return;
        activeUserId = session.user.id;
        expirationInProgress = false;
        const signedInAt = Date.now();
        localStorage.setItem(
          loginTimeKey(session.user.id),
          String(signedInAt),
        );
        localStorage.removeItem(LEGACY_LOGIN_TIME_KEY);
        setUser(session.user);
        setLoading(false);
        scheduleExpiration(signedInAt);
        return;
      }

      if (event === 'INITIAL_SESSION') {
        initializeSession(session);
        return;
      }

      if (session?.user) {
        setUser(session.user);
      }
    });

    return () => {
      clearTimer();
      subscription.unsubscribe();
    };
  }, [navigate]);

  return { user, loading };
}