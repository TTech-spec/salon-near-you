import { createContext, ReactNode, useContext, useState } from 'react';

export type Draft = {
  salonId?: string;
  serviceIds: string[];
  stylistId?: string; // 'any' | 'multiple' | stylist id
  date?: string; // ISO yyyy-mm-dd
  time?: string;
};

const Ctx = createContext<{ draft: Draft; update: (p: Partial<Draft>) => void; reset: () => void } | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>({ serviceIds: [] });
  return (
    <Ctx.Provider value={{ draft, update: (p) => setDraft((d) => ({ ...d, ...p })), reset: () => setDraft({ serviceIds: [] }) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useBooking() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useBooking must be used inside BookingProvider');
  return v;
}
