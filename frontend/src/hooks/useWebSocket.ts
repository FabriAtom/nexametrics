import { useEffect, useRef, useState, useCallback } from 'react';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { queryClient } from '@/lib/queryClient';
import type { MetricEvent } from '@/types/models';

const MAX_EVENTS = 50;

declare global {
  interface Window {
    Pusher: typeof Pusher;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Echo: Echo<any>;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let echoInstance: Echo<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getEcho(): Echo<any> {
  if (!echoInstance) {
    window.Pusher = Pusher;
    echoInstance = new Echo({
      broadcaster: 'pusher',
      key: import.meta.env.VITE_PUSHER_APP_KEY,
      cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
      wsHost: import.meta.env.VITE_PUSHER_HOST,
      wsPort: Number(import.meta.env.VITE_PUSHER_PORT ?? 6001),
      forceTLS: import.meta.env.VITE_PUSHER_SCHEME === 'https',
      authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') ?? ''}`,
          Accept: 'application/json',
        },
      },
    });
    window.Echo = echoInstance;
  }
  return echoInstance;
}

export function useWebSocket() {
  const [events, setEvents] = useState<MetricEvent[]>([]);
  const { user } = useAuthStore();
  const setWsConnected = useUiStore((s) => s.setWsConnected);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const channelRef = useRef<any>(null);

  const addEvent = useCallback((event: MetricEvent) => {
    setEvents((prev) => {
      const updated = [event, ...prev];
      return updated.slice(0, MAX_EVENTS);
    });
    void queryClient.invalidateQueries({ queryKey: ['dashboard', 'events'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
  }, []);

  useEffect(() => {
    if (!user) return;

    const echo = getEcho();

    try {
      channelRef.current = echo
        .private(`dashboard.${user.id}`)
        .listen('.MetricUpdated', (data: MetricEvent) => {
          addEvent(data);
        })
        .subscribed(() => {
          setWsConnected(true);
        })
        .error(() => {
          setWsConnected(false);
        });
    } catch {
      setWsConnected(false);
    }

    return () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      channelRef.current?.stopListening('.MetricUpdated');
      echo.leave(`dashboard.${user.id}`);
      setWsConnected(false);
    };
  }, [user, addEvent, setWsConnected]);

  const isConnected = useUiStore((s) => s.wsConnected);

  return { events, isConnected };
}
