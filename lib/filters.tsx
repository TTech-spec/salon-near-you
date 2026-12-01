import { createContext, ReactNode, useContext, useState } from 'react';
import { Salon } from './data';

export type SortBy = 'nearest' | 'rating' | 'reviews';
export type Filters = { sortBy: SortBy; minRating: number; categories: string[] };
export const defaultFilters: Filters = { sortBy: 'nearest', minRating: 0, categories: [] };

const Ctx = createContext<{ filters: Filters; setFilters: (f: Filters) => void } | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  return <Ctx.Provider value={{ filters, setFilters }}>{children}</Ctx.Provider>;
}

export function useFilters() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useFilters must be used inside FiltersProvider');
  return v;
}

export function applyFilters(list: Salon[], f: Filters) {
  const km = (s: Salon) => parseFloat(s.distance) || 0;
  return list
    .filter((s) => s.rating >= f.minRating)
    .filter((s) => !f.categories.length || f.categories.some((c) => s.services.includes(c)))
    .sort((a, b) => f.sortBy === 'rating' ? b.rating - a.rating : f.sortBy === 'reviews' ? b.reviews - a.reviews : km(a) - km(b));
}
