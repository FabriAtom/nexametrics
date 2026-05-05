import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { ExportButton } from '@/components/shared/ExportButton';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { Badge } from '@/components/ui';
import { analyticsApi } from './analyticsApi';
import { useFiltersStore } from '@/store/filtersStore';
import { formatDate, formatNumber } from '@/lib/utils';
import type { MetricCategory } from '@/types/models';
import type { Column } from '@/components/shared/DataTable';

type AnalyticsTab = 'overview' | 'revenue' | 'users' | 'performance' | 'conversion';

const TABS: { id: AnalyticsTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'revenue', label: 'Revenue' },
  { id: 'users', label: 'Users' },
  { id: 'performance', label: 'Performance' },
  { id: 'conversion', label: 'Conversion' },
];

const TAB_CATEGORY_MAP: Record<AnalyticsTab, MetricCategory> = {
  overview: 'revenue',
  revenue: 'revenue',
  users: 'users',
  performance: 'performance',
  conversion: 'conversion',
};

const RAW_COLUMNS: Column<Record<string, unknown>>[] = [
  {
    key: 'name',
    label: 'Metrica',
    sortable: true,
  },
  {
    key: 'category',
    label: 'Categoria',
    sortable: true,
    render: (v) => (
      <Badge variant="neutral">{String(v)}</Badge>
    ),
  },
  {
    key: 'value',
    label: 'Valore',
    sortable: true,
    render: (v) => formatNumber(Number(v)),
  },
  {
    key: 'unit',
    label: 'Unità',
  },
  {
    key: 'source',
    label: 'Sorgente',
  },
  {
    key: 'recorded_at',
    label: 'Data',
    sortable: true,
    render: (v) => formatDate(String(v)),
  },
];

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('overview');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('recorded_at');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const { getFromDate, getToDate } = useFiltersStore();
  const from = getFromDate();
  const to = getToDate();

  const category = TAB_CATEGORY_MAP[activeTab];

  const { data: raw, isLoading: rawLoading } = useQuery({
    queryKey: ['analytics', 'raw', category, from, to, page, sort, direction],
    queryFn: () =>
      analyticsApi.getRaw({ category, from, to, page, per_page: 15, sort, direction }),
  });

  async function handleExport() {
    const blob = new Blob(
      [raw?.data.map((r) => Object.values(r).join(',')).join('\n') ?? ''],
      { type: 'text/csv' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexametrics-${category}-${from}-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleSort(key: string, dir: 'asc' | 'desc') {
    setSort(key);
    setDirection(dir);
    setPage(1);
  }

  return (
    <PageWrapper
      title="Analytics"
      description="Analisi avanzate delle metriche con drill-down e confronto periodi"
      actions={
        <div className="flex items-center gap-2">
          <ExportButton onExport={handleExport} />
          <DateRangePicker />
        </div>
      }
    >
      {/* Tabs */}
      <div className="flex gap-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setPage(1); }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Raw data table */}
      <ErrorBoundary>
        <DataTable<Record<string, unknown>>
          columns={RAW_COLUMNS}
          data={(raw?.data ?? []) as unknown as Record<string, unknown>[]}
          isLoading={rawLoading}
          pagination={raw?.meta?.pagination}
          onPageChange={setPage}
          onSort={handleSort}
          emptyTitle="Nessun dato nel periodo selezionato"
          emptyDescription="Modifica il filtro data o seleziona una categoria diversa"
        />
      </ErrorBoundary>
    </PageWrapper>
  );
}
