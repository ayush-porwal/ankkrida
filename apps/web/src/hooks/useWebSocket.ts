import { useEffect, useRef, useState, useCallback } from 'react';
import { WS_EVENTS, type WSMessage } from '@ankkrida/shared';
import { getWsUrl } from '../lib/utils';

interface UseWebSocketOptions {
  onMessage?: (event: WSMessage) => void;
}

export function useWebSocket(sessionId: string | undefined, userId: string | undefined, options?: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const connect = useCallback(() => {
    if (!sessionId || !userId) return;

    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);

      // Join session
      ws.send(JSON.stringify({
        event: WS_EVENTS.JOIN_SESSION,
        data: { sessionId, userId },
        timestamp: Date.now(),
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message: WSMessage = JSON.parse(event.data);
        options?.onMessage?.(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);

      // Attempt to reconnect after 3 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log('Attempting to reconnect...');
        connect();
      }, 3000);
    };
  }, [sessionId, userId, options]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const sendMessage = useCallback((event: string, data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        event,
        data,
        timestamp: Date.now(),
      }));
    }
  }, []);

  return {
    isConnected,
    sendMessage,
  };
}
