import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { SkeletonChart } from '@/components/ui';
import { formatNumber } from '@/lib/utils';
import type { BreakdownItem } from '@/types/models';

const SOURCE_COLORS: Record<string, string> = {
  organic: '#6366f1',
  paid: '#8b5cf6',
  referral: '#06b6d4',
  direct: '#10b981',
};

interface UsersBarChartProps {
  data: BreakdownItem[];
  isLoading?: boolean;
}

const UsersBarChart = React.memo(function UsersBarChart({
  data,
  isLoading,
}: UsersBarChartProps) {
  if (isLoading) return <SkeletonChart />;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-6">
        Users by Source
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.06} vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatNumber(v)}
            width={50}
          />
          <Tooltip content={<ChartTooltip formatter={(v) => formatNumber(Number(v))} />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
          <Bar dataKey="value" name="Utenti" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={SOURCE_COLORS[entry.name] ?? '#6366f1'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

export default UsersBarChart;
