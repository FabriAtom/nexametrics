import React, { useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { SkeletonChart } from '@/components/ui';
import type { BreakdownItem } from '@/types/models';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

interface ConversionPieChartProps {
  data: BreakdownItem[];
  isLoading?: boolean;
}

const ConversionPieChart = React.memo(function ConversionPieChart({
  data,
  isLoading,
}: ConversionPieChartProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (isLoading) return <SkeletonChart />;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-card shadow-card p-6">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-6">
        Conversion Breakdown
      </h3>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <ResponsiveContainer width={240} height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={activeIndex >= 0 ? 95 : 90}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                  opacity={activeIndex === index ? 1 : 0.7}
                  strokeWidth={activeIndex === index ? 2 : 0}
                  stroke={activeIndex === index ? COLORS[index % COLORS.length] : 'none'}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [String(value), '']}
              contentStyle={{
                backgroundColor: 'var(--tw-bg-white, white)',
                border: '1px solid rgb(229 231 235)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="flex flex-col gap-2 flex-1">
          {data.map((item, index) => (
            <button
              key={item.name}
              onClick={() => setActiveIndex(index)}
              className="flex items-center justify-between gap-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg px-2 py-1 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-gray-700 dark:text-gray-300">{item.name}</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {item.percentage.toFixed(1)}%
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default ConversionPieChart;
