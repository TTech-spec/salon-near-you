import {
  addDoc, collection, deleteDoc, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from './firebase';

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';
export type Booking = {
  id: string;
  userId: string;
  salonId: string;
  serviceIds: string[];
  stylistId: string;
  date: string;
  time: string;
  total: number;
  paymentMethod: string;
  status: BookingStatus;
  customerName?: string;
};

export async function createBooking(b: Omit<Booking, 'id' | 'status'>) {
  const ref = await addDoc(collection(db, 'bookings'), { ...b, status: 'upcoming', createdAt: serverTimestamp() });
  return ref.id;
}

export const cancelBooking = (id: string) => updateDoc(doc(db, 'bookings', id), { status: 'cancelled' });

export function useBookings(userId?: string) {
  const [items, setItems] = useState<Booking[]>([]);
  useEffect(() => {
    if (!userId) return setItems([]);
    const q = query(collection(db, 'bookings'), where('userId', '==', userId), orderBy('date', 'asc'));
    return onSnapshot(q, (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))),
      (e) => console.warn('bookings', e.message));
  }, [userId]);
  return items;
}

export function useFavourites(userId?: string) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    if (!userId) return setIds([]);
    return onSnapshot(collection(db, 'users', userId, 'favourites'), (snap) => setIds(snap.docs.map((d) => d.id)),
      (e) => console.warn('favourites', e.message));
  }, [userId]);

  async function toggle(salonId: string) {
    if (!userId) return;
    const ref = doc(db, 'users', userId, 'favourites', salonId);
    if (ids.includes(salonId)) await deleteDoc(ref);
    else await setDoc(ref, { createdAt: serverTimestamp() });
  }
  return { ids, toggle };
}

export async function getBooking(id: string): Promise<Booking> {
  const snap = await getDoc(doc(db, 'bookings', id));
  if (!snap.exists()) throw new Error('Booking not found');
  return { id: snap.id, ...(snap.data() as Omit<Booking, 'id'>) };
}
