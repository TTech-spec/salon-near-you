import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, orderBy } from 'firebase/firestore';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { coverPhotos, salons as sampleSalons, Salon, Service } from './data';
import type { Booking } from './db';
import { db } from './firebase';

export type DayHours = { open: boolean; from: string; to: string };
export type SalonDoc = {
  ownerId: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  about: string;
  lat: number;
  lng: number;
  coverIndex: number;
  menu: Service[];
  hours: DayHours[]; // index 0 = Monday
  status: 'active' | 'paused';
};

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** "Mon - Sat, 9:00 AM - 8:00 PM" style summary for the salon page. */
export function hoursSummary(hours: DayHours[]) {
  const open = hours.map((h, i) => ({ ...h, day: DAYS[i] })).filter((h) => h.open);
  if (!open.length) return 'Closed';
  const first = open[0], last = open[open.length - 1];
  const range = open.length === 1 ? first.day : `${first.day} - ${last.day}`;
  return `${range}, ${first.from} - ${first.to}`;
}

/** Converts a Firestore salon into the shape the customer screens use. */
function toSalon(id: string, d: SalonDoc): Salon {
  return {
    id, ownerId: d.ownerId, name: d.name, address: `${d.address}, ${d.city}`, phone: d.phone,
    distance: '', rating: 0, reviews: 0, image: coverPhotos[d.coverIndex] ?? coverPhotos[0],
    about: d.about || `${d.name} in ${d.city}.`, hours: hoursSummary(d.hours), lat: d.lat, lng: d.lng,
    services: Array.from(new Set(d.menu.map((m) => m.category))), menu: d.menu,
  };
}

type Ctx = { salons: Salon[]; getSalon: (id?: string) => Salon | undefined };
const SalonsCtx = createContext<Ctx | null>(null);

/** All salons: registered ones from Firestore (live) followed by the bundled sample salons. */
export function SalonsProvider({ children }: { children: ReactNode }) {
  const [registered, setRegistered] = useState<Salon[]>([]);
  useEffect(() => onSnapshot(query(collection(db, 'salons'), where('status', '==', 'active')),
    (snap) => setRegistered(snap.docs.map((d) => toSalon(d.id, d.data() as SalonDoc))),
    (e) => console.warn('salons', e.message)), []);

  const value = useMemo(() => {
    const all = [...registered, ...sampleSalons];
    return { salons: all, getSalon: (id?: string) => all.find((s) => s.id === id) };
  }, [registered]);
  return <SalonsCtx.Provider value={value}>{children}</SalonsCtx.Provider>;
}

export function useSalons() {
  const v = useContext(SalonsCtx);
  if (!v) throw new Error('useSalons must be used inside SalonsProvider');
  return v;
}

/** The signed-in barber's own salon (doc id = their uid), or null if they haven't registered. */
export function useMySalon(uid?: string) {
  const [salon, setSalon] = useState<(SalonDoc & { id: string }) | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!uid) { setSalon(null); setLoading(false); return; }
    return onSnapshot(doc(db, 'salons', uid), (d) => {
      setSalon(d.exists() ? { id: d.id, ...(d.data() as SalonDoc) } : null);
      setLoading(false);
    }, () => setLoading(false));
  }, [uid]);
  return { salon, loading };
}

/** Free geocoding with OpenStreetMap Nominatim. Returns null if the address can't be found. */
export async function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`,
      { headers: { Accept: 'application/json' } });
    const [hit] = await res.json();
    return hit ? { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon) } : null;
  } catch { return null; }
}

export async function registerSalon(uid: string, data: Omit<SalonDoc, 'ownerId' | 'status'>) {
  await setDoc(doc(db, 'salons', uid), { ...data, ownerId: uid, status: 'active', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await setDoc(doc(db, 'users', uid), { role: 'barber' }, { merge: true });
}

export const setSalonStatus = (uid: string, status: 'active' | 'paused') => updateDoc(doc(db, 'salons', uid), { status });

/** Bookings made at the barber's salon (live). */
export function useSalonBookings(salonId?: string) {
  const [items, setItems] = useState<Booking[]>([]);
  useEffect(() => {
    if (!salonId) return setItems([]);
    const q = query(collection(db, 'bookings'), where('salonId', '==', salonId), orderBy('date', 'asc'));
    return onSnapshot(q, (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))),
      (e) => console.warn('salon bookings', e.message));
  }, [salonId]);
  return items;
}

export const completeBooking = (id: string) => updateDoc(doc(db, 'bookings', id), { status: 'completed' });
