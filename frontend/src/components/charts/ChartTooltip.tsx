import { cn } from '@/lib/utils';

interface PayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: PayloadEntry[];
  label?: string | number;
  formatter?: (value: number | string) => string;
  className?: string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
  className,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700',
        'rounded-lg shadow-lg p-3 text-sm min-w-[120px]',
        className,
      )}
    >
      {label !== undefined && (
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
          {String(label)}
        </p>
      )}
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-600 dark:text-gray-400">
              {entry.name}
            </span>
          </div>
          <span className="font-medium text-gray-900 dark:text-gray-100">
            {entry.value !== undefined && formatter
              ? formatter(entry.value)
              : String(entry.value ?? '')}
          </span>
        </div>
      ))}
    </div>
  );
}
