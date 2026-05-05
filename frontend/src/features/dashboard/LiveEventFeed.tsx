import { useQuery } from '@tanstack/react-query';
import { formatRelativeTime } from '@/lib/utils';
import { Badge, SkeletonRow } from '@/components/ui';
import { EmptyState } from '@/components/shared/EmptyState';
import { dashboardApi } from './dashboardApi';
import { useWebSocket } from '@/hooks/useWebSocket';
import type { MetricEvent } from '@/types/models';

type BadgeVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

function severityToBadge(severity: MetricEvent['severity']): BadgeVariant {
  const map: Record<MetricEvent['severity'], BadgeVariant> = {
    info: 'info',
    warning: 'warning',
    critical: 'danger',
  };
  return map[severity];
}

export function LiveEventFeed() {
  const { events: wsEvents, isConnected } = useWebSocket();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'events'],
    queryFn: () => dashboardApi.getEvents(1),
  });

  const combinedEvents: MetricEvent[] = [
    ...wsEvents,
    ...(data?.data ?? []),
  ]
    .filter(
      (event, index, self) => self.findIndex((e) => e.id === event.id) === index,
    )
    .slice(0, 50);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-card shadow-card flex flex-col h-full max-h-[480px]">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Live Events
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <span
            className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-300 dark:bg-gray-600'}`}
          />
          {isConnected ? 'Connesso' : 'Disconnesso'}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800 scrollbar-thin">
        {isLoading && !wsEvents.length ? (
          <div className="p-4 space-y-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        ) : combinedEvents.length === 0 ? (
          <EmptyState
            title="Nessun evento"
            description="Gli eventi appariranno qui in tempo reale"
          />
        ) : (
          combinedEvents.map((event, index) => (
            <div
              key={event.id}
              className={`px-5 py-3.5 flex items-start gap-3 ${
                index === 0 && wsEvents.some((e) => e.id === event.id)
                  ? 'animate-slideIn'
                  : ''
              }`}
            >
              <Badge
                variant={severityToBadge(event.severity)}
                dot
                className="mt-0.5 shrink-0"
              >
                {event.severity}
              </Badge>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {event.title}
                </p>
                {event.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {event.description}
                  </p>
                )}
              </div>
              <time className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap shrink-0">
                {formatRelativeTime(event.occurred_at)}
              </time>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
