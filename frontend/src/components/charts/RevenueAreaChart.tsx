import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { SkeletonChart } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';
import type { TimeSeriesPoint } from '@/types/models';

interface RevenueAreaChartProps {
  data: TimeSeriesPoint[];
  isLoading?: boolean;
}

const RevenueAreaChart = React.memo(function RevenueAreaChart({
  data,
  isLoading,
}: RevenueAreaChartProps) {
  if (isLoading) return <SkeletonChart />;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-6">
        Revenue Over Time
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.06} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatCurrency(v)}
            width={70}
          />
          <Tooltip
            content={<ChartTooltip formatter={(v) => formatCurrency(Number(v))} />}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 16 }}
          />
          <Area
            type="monotone"
            dataKey="value"
            name="Revenue"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#revenueGradient)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

export default RevenueAreaChart;
