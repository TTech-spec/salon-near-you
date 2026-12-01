import { onAuthStateChanged, signInAnonymously, signOut as fbSignOut, updateProfile, User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { auth, db, isFirebaseConfigured } from './firebase';

type AuthCtx = {
  user: User | null;
  loading: boolean;
  /** Completes sign-in after the verification step and stores the contact on the user's profile. */
  completeSignIn: (contact: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  async function completeSignIn(contact: string) {
    if (!isFirebaseConfigured) throw new Error('Firebase is not configured. Add your keys to .env (see .env.example).');
    // NOTE: the 4-digit code screen is UI only. Real OTP delivery needs Firebase Phone Auth
    // (requires a dev build) or a Cloud Function that emails a code. Until then the user
    // is signed in anonymously and their email/phone is saved on their profile.
    const cred = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
    await updateProfile(cred.user, { displayName: contact });
    await setDoc(doc(db, 'users', cred.user.uid), { contact, updatedAt: serverTimestamp() }, { merge: true });
    setUser(auth.currentUser);
  }

  return (
    <Ctx.Provider value={{ user, loading, completeSignIn, signOut: () => fbSignOut(auth) }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}
