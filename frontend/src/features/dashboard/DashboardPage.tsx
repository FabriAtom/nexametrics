import { useQuery } from '@tanstack/react-query';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { MetricCard } from '@/components/charts/MetricCard';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { LiveEventFeed } from './LiveEventFeed';
import { useFiltersStore } from '@/store/filtersStore';
import { dashboardApi } from './dashboardApi';
import RevenueAreaChart from '@/components/charts/RevenueAreaChart';
import UsersBarChart from '@/components/charts/UsersBarChart';
import PerformanceLineChart from '@/components/charts/PerformanceLineChart';
import ConversionPieChart from '@/components/charts/ConversionPieChart';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';

export default function DashboardPage() {
  const { getFromDate, getToDate, datePreset } = useFiltersStore();
  const from = getFromDate();
  const to = getToDate();

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['dashboard', 'overview', from, to],
    queryFn: () => dashboardApi.getOverview(from, to),
  });

  const { data: revenue, isLoading: revenueLoading } = useQuery({
    queryKey: ['dashboard', 'revenue', from, to],
    queryFn: () => dashboardApi.getRevenue(from, to),
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['dashboard', 'users', from, to],
    queryFn: () => dashboardApi.getUsers(from, to),
  });

  const performancePlaceholder = [
    { date: 'Lun', p50: 45, p95: 120, p99: 210 },
    { date: 'Mar', p50: 52, p95: 135, p99: 240 },
    { date: 'Mer', p50: 48, p95: 110, p99: 195 },
    { date: 'Gio', p50: 61, p95: 145, p99: 260 },
    { date: 'Ven', p50: 43, p95: 105, p99: 185 },
    { date: 'Sab', p50: 38, p95: 98, p99: 170 },
    { date: 'Dom', p50: 35, p95: 92, p99: 160 },
  ];

  return (
    <PageWrapper
      title="Dashboard"
      description={`Panoramica delle metriche — periodo: ${datePreset}`}
      actions={<DateRangePicker />}
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <ErrorBoundary>
          <MetricCard
            data={
              overview?.revenue ?? {
                label: 'Total Revenue',
                value: 0,
                unit: '$',
                change_percent: 0,
                trend: 'stable',
                sparkline: [],
              }
            }
            isLoading={overviewLoading}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <MetricCard
            data={
              overview?.users ?? {
                label: 'Active Users',
                value: 0,
                unit: 'count',
                change_percent: 0,
                trend: 'stable',
                sparkline: [],
              }
            }
            isLoading={overviewLoading}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <MetricCard
            data={
              overview?.conversion ?? {
                label: 'Conversion Rate',
                value: 0,
                unit: '%',
                change_percent: 0,
                trend: 'stable',
                sparkline: [],
              }
            }
            isLoading={overviewLoading}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <MetricCard
            data={
              overview?.avg_response_time ?? {
                label: 'Avg Response Time',
                value: 0,
                unit: 'ms',
                change_percent: 0,
                trend: 'stable',
                sparkline: [],
              }
            }
            isLoading={overviewLoading}
          />
        </ErrorBoundary>
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ErrorBoundary>
          <RevenueAreaChart
            data={revenue?.series ?? []}
            isLoading={revenueLoading}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <UsersBarChart
            data={users?.by_source ?? []}
            isLoading={usersLoading}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <PerformanceLineChart data={performancePlaceholder} />
        </ErrorBoundary>
        <ErrorBoundary>
          <ConversionPieChart
            data={[
              { name: 'Direct', value: 42, percentage: 42 },
              { name: 'Organic', value: 28, percentage: 28 },
              { name: 'Referral', value: 18, percentage: 18 },
              { name: 'Paid', value: 12, percentage: 12 },
            ]}
          />
        </ErrorBoundary>
      </div>

      {/* Live event feed */}
      <ErrorBoundary>
        <LiveEventFeed />
      </ErrorBoundary>
    </PageWrapper>
  );
}
