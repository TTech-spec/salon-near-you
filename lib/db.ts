import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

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
};

// Postgres columns are snake_case; the app uses camelCase.
type Row = {
  id: string; user_id: string; salon_id: string; service_ids: string[]; stylist_id: string;
  date: string; time: string; total: number; payment_method: string; status: BookingStatus;
};
const fromRow = (r: Row): Booking => ({
  id: r.id, userId: r.user_id, salonId: r.salon_id, serviceIds: r.service_ids, stylistId: r.stylist_id,
  date: r.date, time: r.time, total: Number(r.total), paymentMethod: r.payment_method, status: r.status,
});

export async function createBooking(b: Omit<Booking, 'id' | 'status'>) {
  const { data, error } = await supabase.from('bookings').insert({
    user_id: b.userId, salon_id: b.salonId, service_ids: b.serviceIds, stylist_id: b.stylistId,
    date: b.date, time: b.time, total: b.total, payment_method: b.paymentMethod,
  }).select('id').single();
  if (error) throw error;
  return data.id as string;
}

export async function cancelBooking(id: string) {
  const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
  if (error) throw error;
}

export async function getBooking(id: string) {
  const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single();
  if (error) throw error;
  return fromRow(data as Row);
}

/** Live list of the user's bookings (initial fetch + realtime updates). */
export function useBookings(userId?: string) {
  const [items, setItems] = useState<Booking[]>([]);
  const load = useCallback(async () => {
    if (!userId) return setItems([]);
    const { data, error } = await supabase.from('bookings').select('*').eq('user_id', userId).order('date');
    if (error) console.warn('bookings', error.message);
    else setItems((data as Row[]).map(fromRow));
  }, [userId]);

  useEffect(() => {
    load();
    if (!userId) return;
    const ch = supabase.channel(`bookings:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings', filter: `user_id=eq.${userId}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [userId, load]);
  return items;
}

/** The user's favourite salon ids, with optimistic toggle. */
export function useFavourites(userId?: string) {
  const [ids, setIds] = useState<string[]>([]);
  const load = useCallback(async () => {
    if (!userId) return setIds([]);
    const { data, error } = await supabase.from('favourites').select('salon_id').eq('user_id', userId);
    if (error) console.warn('favourites', error.message);
    else setIds(data.map((r) => r.salon_id as string));
  }, [userId]);

  useEffect(() => {
    load();
    if (!userId) return;
    const ch = supabase.channel(`favourites:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'favourites', filter: `user_id=eq.${userId}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [userId, load]);

  async function toggle(salonId: string) {
    if (!userId) return;
    const isFav = ids.includes(salonId);
    setIds((cur) => (isFav ? cur.filter((x) => x !== salonId) : [...cur, salonId])); // optimistic
    const { error } = isFav
      ? await supabase.from('favourites').delete().eq('user_id', userId).eq('salon_id', salonId)
      : await supabase.from('favourites').insert({ user_id: userId, salon_id: salonId });
    if (error) { console.warn('favourites', error.message); load(); }
  }
  return { ids, toggle };
}
