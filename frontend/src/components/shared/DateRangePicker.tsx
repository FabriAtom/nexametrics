import { Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFiltersStore } from '@/store/filtersStore';
import type { DateRangePreset } from '@/types/models';

const PRESETS: { label: string; value: DateRangePreset }[] = [
  { label: 'Oggi', value: 'today' },
  { label: '7 giorni', value: '7d' },
  { label: '30 giorni', value: '30d' },
  { label: '90 giorni', value: '90d' },
  { label: '1 anno', value: '1y' },
];

export function DateRangePicker() {
  const { datePreset, setDatePreset, customFrom, customTo, setCustomRange } =
    useFiltersStore();

  return (
    <div className="flex items-center gap-1 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-1">
      <Calendar size={14} className="text-gray-400 ml-2 shrink-0" />
      {PRESETS.map((preset) => (
        <button
          key={preset.value}
          onClick={() => setDatePreset(preset.value)}
          className={cn(
            'px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap',
            datePreset === preset.value
              ? 'bg-brand-600 text-white'
              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
          )}
        >
          {preset.label}
        </button>
      ))}

      {/* Custom range inputs */}
      <div className="flex items-center gap-1 ml-1 pl-1 border-l border-gray-200 dark:border-gray-700">
        <input
          type="date"
          value={customFrom ?? ''}
          onChange={(e) => {
            const to = customTo ?? new Date().toISOString().split('T')[0];
            setCustomRange(e.target.value, to);
          }}
          className={cn(
            'text-xs px-2 py-1.5 rounded-md border-0 bg-transparent',
            'text-gray-600 dark:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-brand-500',
            'cursor-pointer',
          )}
          aria-label="Data inizio"
        />
        <span className="text-gray-300 dark:text-gray-600 text-xs">–</span>
        <input
          type="date"
          value={customTo ?? ''}
          onChange={(e) => {
            const from = customFrom ?? new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
            setCustomRange(from, e.target.value);
          }}
          className={cn(
            'text-xs px-2 py-1.5 rounded-md border-0 bg-transparent',
            'text-gray-600 dark:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-brand-500',
            'cursor-pointer',
          )}
          aria-label="Data fine"
        />
      </div>
    </div>
  );
}
