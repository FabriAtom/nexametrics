import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { SkeletonChart } from '@/components/ui';
import { formatMs } from '@/lib/utils';

interface PerformanceDataPoint {
  date: string;
  p50: number;
  p95: number;
  p99: number;
}

interface PerformanceLineChartProps {
  data: PerformanceDataPoint[];
  isLoading?: boolean;
}

const PerformanceLineChart = React.memo(function PerformanceLineChart({
  data,
  isLoading,
}: PerformanceLineChartProps) {
  if (isLoading) return <SkeletonChart />;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-6">
        Performance Metrics
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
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
            tickFormatter={(v: number) => formatMs(v)}
            width={60}
          />
          <Tooltip content={<ChartTooltip formatter={(v) => formatMs(Number(v))} />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
          <Line type="monotone" dataKey="p50" name="p50" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          <Line type="monotone" dataKey="p95" name="p95" stroke="#f59e0b" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          <Line type="monotone" dataKey="p99" name="p99" stroke="#ef4444" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

export default PerformanceLineChart;
