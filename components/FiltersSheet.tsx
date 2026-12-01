import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, fonts, radius } from '../constants/theme';
import { categories } from '../lib/data';
import { defaultFilters, Filters, SortBy, useFilters } from '../lib/filters';
import { BottomSheet } from './BottomSheet';
import { Button } from './ui';

const SORTS: { id: SortBy; label: string }[] = [
  { id: 'nearest', label: 'Nearest' }, { id: 'rating', label: 'Top Rated' }, { id: 'reviews', label: 'Most Reviewed' },
];
const RATINGS = [0, 3, 4, 4.5];

/** Figma "Filters" bottom sheet on the map flow. */
export function FiltersSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { filters, setFilters } = useFilters();
  const [draft, setDraft] = useState<Filters>(filters);
  useEffect(() => { if (visible) setDraft(filters); }, [visible]);
  const toggleCat = (id: string) => setDraft((d) => ({ ...d, categories: d.categories.includes(id) ? d.categories.filter((c) => c !== id) : [...d.categories, id] }));

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading }}>Filters</Text>
        <Pressable onPress={() => setDraft(defaultFilters)} hitSlop={10}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.primary }}>Reset</Text>
        </Pressable>
      </View>

      <Label>Sort by</Label>
      {SORTS.map((x) => (
        <Pressable key={x.id} onPress={() => setDraft({ ...draft, sortBy: x.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 }}>
          <Ionicons name={draft.sortBy === x.id ? 'radio-button-on' : 'radio-button-off'} size={20} color={draft.sortBy === x.id ? colors.primary : colors.disabled} />
          <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.heading }}>{x.label}</Text>
        </Pressable>
      ))}

      <Label style={{ marginTop: 16 }}>Rating</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {RATINGS.map((r) => <Chip key={r} on={draft.minRating === r} label={r ? `${r}+ ★` : 'Any'} onPress={() => setDraft({ ...draft, minRating: r })} />)}
      </View>

      <Label style={{ marginTop: 16 }}>Services</Label>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {categories.map((c) => <Chip key={c.id} on={draft.categories.includes(c.id)} label={c.label} onPress={() => toggleCat(c.id)} />)}
      </View>

      <Button title="Apply" style={{ marginTop: 24 }} onPress={() => { setFilters(draft); onClose(); }} />
    </BottomSheet>
  );
}

function Label({ children, style }: { children: string; style?: object }) {
  return <Text style={[{ fontFamily: fonts.medium, fontSize: 14, color: colors.body, marginBottom: 8 }, style]}>{children}</Text>;
}

function Chip({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ height: 36, paddingHorizontal: 12, borderRadius: radius.sm, justifyContent: 'center',
      backgroundColor: on ? colors.primary : colors.input }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: on ? colors.white : colors.heading }}>{label}</Text>
    </Pressable>
  );
}
