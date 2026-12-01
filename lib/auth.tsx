import type { Session, User } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from './supabase';

const isEmail = (v: string) => v.includes('@');
/** Supabase wants phone numbers in E.164 format, e.g. +2348012345678. */
const normalisePhone = (v: string) => { const d = v.replace(/[^\d+]/g, ''); return d.startsWith('+') ? d : `+${d}`; };

type AuthCtx = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  /** Sends a one-time code by email (or SMS for phone numbers). Creates the account if it doesn't exist. */
  sendCode: (contact: string) => Promise<void>;
  /** Checks the code and signs the user in. */
  verifyCode: (contact: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

function requireConfig() {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured. Add your URL and anon key to .env (see .env.example).');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function sendCode(contact: string) {
    requireConfig();
    const { error } = isEmail(contact)
      ? await supabase.auth.signInWithOtp({ email: contact.trim(), options: { shouldCreateUser: true } })
      : await supabase.auth.signInWithOtp({ phone: normalisePhone(contact), options: { shouldCreateUser: true } });
    if (error) throw error;
  }

  async function verifyCode(contact: string, code: string) {
    requireConfig();
    const { data, error } = isEmail(contact)
      ? await supabase.auth.verifyOtp({ email: contact.trim(), token: code, type: 'email' })
      : await supabase.auth.verifyOtp({ phone: normalisePhone(contact), token: code, type: 'sms' });
    if (error) throw error;
    if (data.user) {
      // Keep a public profile row in sync (table + RLS are in supabase/schema.sql).
      await supabase.from('profiles').upsert({ id: data.user.id, contact: contact.trim() });
    }
  }

  return (
    <Ctx.Provider value={{ session, user: session?.user ?? null, loading, sendCode, verifyCode, signOut: async () => { await supabase.auth.signOut(); } }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

/** Name shown in the UI: email or phone. */
export const displayName = (u: User | null) => u?.email || u?.phone || 'Guest';
