import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className,
      )}
    >
      <svg
        className="w-20 h-20 text-gray-300 dark:text-gray-700 mb-4"
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="10" y="20" width="60" height="45" rx="6" fill="currentColor" opacity="0.4" />
        <rect x="20" y="30" width="40" height="4" rx="2" fill="currentColor" />
        <rect x="20" y="40" width="28" height="4" rx="2" fill="currentColor" />
        <rect x="20" y="50" width="36" height="4" rx="2" fill="currentColor" />
        <circle cx="60" cy="20" r="12" fill="currentColor" opacity="0.6" />
        <path d="M56 20h8M60 16v8" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mb-4">
          {description}
        </p>
      )}
      {action && (
        <Button variant="secondary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
