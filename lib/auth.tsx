import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut as fbSignOut, updateProfile, User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { auth, db, isFirebaseConfigured } from './firebase';

type AuthCtx = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  /** Creates the account, saves a profile and sends a (free) verification email. */
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

function requireConfig() {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured. Add your keys to .env (see .env.example).');
}

/** Turns Firebase error codes into friendly messages. */
export function authErrorMessage(e: any): string {
  switch (e?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Email or password is incorrect.';
    case 'auth/email-already-in-use': return 'An account with this email already exists. Try signing in.';
    case 'auth/weak-password': return 'Password must be at least 6 characters.';
    case 'auth/invalid-email': return 'Please enter a valid email address.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed': return 'No internet connection. Please try again.';
    default: return e?.message ?? 'Something went wrong. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); });
  }, []);

  async function signIn(email: string, password: string) {
    requireConfig();
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }

  async function signUp(email: string, password: string, name?: string) {
    requireConfig();
    const { user: u } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name?.trim()) await updateProfile(u, { displayName: name.trim() });
    await setDoc(doc(db, 'users', u.uid), { email: u.email, name: name?.trim() ?? null, createdAt: serverTimestamp() }, { merge: true });
    setUser({ ...u } as User);
    sendEmailVerification(u).catch(() => {}); // free; not required to use the app
  }

  async function resetPassword(email: string) {
    requireConfig();
    await sendPasswordResetEmail(auth, email.trim());
  }

  async function updateName(name: string) {
    const u = auth.currentUser;
    if (!u) return;
    await updateProfile(u, { displayName: name.trim() });
    await setDoc(doc(db, 'users', u.uid), { name: name.trim() }, { merge: true });
    setUser({ ...u } as User); // new object so screens re-render with the new name
  }

  async function resendVerification() {
    if (auth.currentUser) await sendEmailVerification(auth.currentUser);
  }

  return (
    <Ctx.Provider value={{ user, loading, signIn, signUp, updateName, resendVerification, resetPassword, signOut: () => fbSignOut(auth) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}
