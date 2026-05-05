import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
  type CSSProperties,
} from 'react';
import { cn } from '@/lib/utils';

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: TooltipPosition;
  delay?: number;
  className?: string;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  delay = 300,
  className,
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({});
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showTooltip() {
    timerRef.current = setTimeout(() => setVisible(true), delay);
  }

  function hideTooltip() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
  }

  useEffect(() => {
    if (visible && wrapperRef.current && tooltipRef.current) {
      const wRect = wrapperRef.current.getBoundingClientRect();
      const tRect = tooltipRef.current.getBoundingClientRect();
      const gap = 8;
      const computed: CSSProperties = {};

      if (position === 'top') {
        computed.top = -tRect.height - gap;
        computed.left = (wRect.width - tRect.width) / 2;
      } else if (position === 'bottom') {
        computed.top = wRect.height + gap;
        computed.left = (wRect.width - tRect.width) / 2;
      } else if (position === 'left') {
        computed.top = (wRect.height - tRect.height) / 2;
        computed.left = -tRect.width - gap;
      } else {
        computed.top = (wRect.height - tRect.height) / 2;
        computed.left = wRect.width + gap;
      }

      setStyle(computed);
    }
  }, [visible, position]);

  return (
    <div
      ref={wrapperRef}
      className="relative inline-flex"
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}
      {visible && (
        <div
          ref={tooltipRef}
          role="tooltip"
          style={style}
          className={cn(
            'absolute z-50 px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap',
            'bg-gray-900 text-gray-100 dark:bg-gray-100 dark:text-gray-900',
            'shadow-lg animate-fadeIn pointer-events-none',
            className,
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}
