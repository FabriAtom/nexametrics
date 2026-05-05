import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { cn, formatCurrency, formatNumber, formatPercent, formatMs } from '@/lib/utils';
import { SkeletonCard } from '@/components/ui';
import type { KpiCard } from '@/types/api';

interface MetricCardProps {
  data: KpiCard;
  isLoading?: boolean;
}

function formatValue(value: number, unit: string): string {
  if (unit === '$') return formatCurrency(value);
  if (unit === 'ms') return formatMs(value);
  if (unit === '%') return `${value.toFixed(1)}%`;
  return formatNumber(value);
}

export function MetricCard({ data, isLoading }: MetricCardProps) {
  if (isLoading) return <SkeletonCard />;

  const { label, value, unit, change_percent, trend, sparkline } = data;

  const trendConfig = {
    up: {
      icon: TrendingUp,
      color: 'text-green-600 dark:text-green-400',
      bg: 'bg-green-50 dark:bg-green-900/20',
    },
    down: {
      icon: TrendingDown,
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-50 dark:bg-red-900/20',
    },
    stable: {
      icon: Minus,
      color: 'text-gray-500 dark:text-gray-400',
      bg: 'bg-gray-100 dark:bg-gray-800',
    },
  }[trend];

  const TrendIcon = trendConfig.icon;
  const isPositive = trend === 'up';
  const isNegative = trend === 'down';
  const sparkColor = isPositive ? '#10b981' : isNegative ? '#ef4444' : '#6b7280';

  return (
    <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {label}
        </span>
        <div
          className={cn(
            'flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
            trendConfig.bg,
            trendConfig.color,
          )}
        >
          <TrendIcon size={12} />
          {formatPercent(Math.abs(change_percent), 1)}
        </div>
      </div>

      <div>
        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          {formatValue(value, unit)}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          vs periodo precedente
        </p>
      </div>

      {sparkline.length > 0 && (
        <div className="h-12">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkline}>
              <Line
                type="monotone"
                dataKey="value"
                stroke={sparkColor}
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
