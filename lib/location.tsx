import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

const KEY = 'salonmate.locations';
type Ctx = { current: string | null; recent: string[]; choose: (loc: string) => void; clearRecent: () => void };
const LocationCtx = createContext<Ctx | null>(null);

/** Selected city + recent searches, persisted on device. */
export function LocationProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (!v) return;
      const saved = JSON.parse(v);
      setCurrent(saved.current ?? null);
      setRecent(saved.recent ?? []);
    }).catch(() => {});
  }, []);

  const save = (c: string | null, r: string[]) => AsyncStorage.setItem(KEY, JSON.stringify({ current: c, recent: r })).catch(() => {});

  function choose(loc: string) {
    const r = [loc, ...recent.filter((x) => x !== loc)].slice(0, 6);
    setCurrent(loc); setRecent(r); save(loc, r);
  }
  function clearRecent() { setRecent([]); save(current, []); }

  return <LocationCtx.Provider value={{ current, recent, choose, clearRecent }}>{children}</LocationCtx.Provider>;
}

export function useLocation() {
  const v = useContext(LocationCtx);
  if (!v) throw new Error('useLocation must be used inside LocationProvider');
  return v;
}
