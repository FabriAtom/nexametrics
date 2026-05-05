import { create } from 'zustand';
import type { DateRangePreset, MetricCategory } from '@/types/models';

interface FiltersState {
  datePreset: DateRangePreset;
  customFrom: string | null;
  customTo: string | null;
  category: MetricCategory | null;
  source: string | null;
}

interface FiltersActions {
  setDatePreset: (preset: DateRangePreset) => void;
  setCustomRange: (from: string, to: string) => void;
  setCategory: (category: MetricCategory | null) => void;
  setSource: (source: string | null) => void;
  reset: () => void;
  getFromDate: () => string;
  getToDate: () => string;
}

type FiltersStore = FiltersState & FiltersActions;

function presetToDate(preset: DateRangePreset): { from: string; to: string } {
  const to = new Date();
  const from = new Date();

  switch (preset) {
    case 'today':
      break;
    case '7d':
      from.setDate(from.getDate() - 7);
      break;
    case '30d':
      from.setDate(from.getDate() - 30);
      break;
    case '90d':
      from.setDate(from.getDate() - 90);
      break;
    case '1y':
      from.setFullYear(from.getFullYear() - 1);
      break;
    default:
      from.setDate(from.getDate() - 30);
  }

  return {
    from: from.toISOString().split('T')[0],
    to: to.toISOString().split('T')[0],
  };
}

const defaults: FiltersState = {
  datePreset: '30d',
  customFrom: null,
  customTo: null,
  category: null,
  source: null,
};

export const useFiltersStore = create<FiltersStore>()((set, get) => ({
  ...defaults,

  setDatePreset: (datePreset) =>
    set({ datePreset, customFrom: null, customTo: null }),

  setCustomRange: (from, to) =>
    set({ datePreset: 'custom', customFrom: from, customTo: to }),

  setCategory: (category) => set({ category }),
  setSource: (source) => set({ source }),
  reset: () => set(defaults),

  getFromDate: () => {
    const { datePreset, customFrom } = get();
    if (datePreset === 'custom' && customFrom) return customFrom;
    return presetToDate(datePreset).from;
  },

  getToDate: () => {
    const { datePreset, customTo } = get();
    if (datePreset === 'custom' && customTo) return customTo;
    return presetToDate(datePreset).to;
  },
}));
