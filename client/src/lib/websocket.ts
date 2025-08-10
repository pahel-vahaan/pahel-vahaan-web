import { useEffect, useRef, useState } from 'react';

interface WebSocketMessage {
  type: string;
  data: any;
}

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  reconnect?: boolean;
  reconnectInterval?: number;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    reconnect = true,
    reconnectInterval = 3000
  } = options;

  const ws = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const connect = () => {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      ws.current = new WebSocket(wsUrl);
      setConnectionStatus('connecting');

      ws.current.onopen = () => {
        setIsConnected(true);
        setConnectionStatus('connected');
        console.log('WebSocket connected');
        onConnect?.();
      };

      ws.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          onMessage?.(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        setConnectionStatus('disconnected');
        console.log('WebSocket disconnected');
        onDisconnect?.();

        // Auto-reconnect if enabled
        if (reconnect && !reconnectTimeoutRef.current) {
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectTimeoutRef.current = undefined;
            connect();
          }, reconnectInterval);
        }
      };

      ws.current.onerror = (error) => {
        setConnectionStatus('error');
        console.error('WebSocket error:', error);
        onError?.(error);
      };
    } catch (error) {
      setConnectionStatus('error');
      console.error('Error creating WebSocket connection:', error);
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = undefined;
    }
    
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.close();
    }
  };

  const sendMessage = (message: WebSocketMessage) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected. Message not sent:', message);
    }
  };

  // Location update helper
  const sendLocationUpdate = (latitude: number, longitude: number, additionalData?: any) => {
    sendMessage({
      type: 'location_update',
      data: {
        latitude,
        longitude,
        timestamp: new Date().toISOString(),
        ...additionalData
      }
    });
  };

  // Ride status update helper
  const sendRideStatusUpdate = (rideId: string, status: string, additionalData?: any) => {
    sendMessage({
      type: 'ride_status_update',
      data: {
        rideId,
        status,
        timestamp: new Date().toISOString(),
        ...additionalData
      }
    });
  };

  // Chat message helper
  const sendChatMessage = (rideId: string, message: string, senderId: string, receiverId: string) => {
    sendMessage({
      type: 'new_message',
      data: {
        rideId,
        message,
        senderId,
        receiverId,
        timestamp: new Date().toISOString()
      }
    });
  };

  // SOS alert helper
  const sendSosAlert = (userId: string, latitude: number, longitude: number, rideId?: string) => {
    sendMessage({
      type: 'sos_alert',
      data: {
        userId,
        latitude,
        longitude,
        rideId,
        timestamp: new Date().toISOString()
      }
    });
  };

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, []);

  return {
    isConnected,
    connectionStatus,
    sendMessage,
    sendLocationUpdate,
    sendRideStatusUpdate,
    sendChatMessage,
    sendSosAlert,
    connect,
    disconnect
  };
}

// Higher-order component for real-time location tracking
export function useLocationTracking(enabled: boolean = false, interval: number = 5000) {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout>();

  const { sendLocationUpdate } = useWebSocket();

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        setLocation(newLocation);
        setError(null);

        // Send location update via WebSocket
        if (enabled) {
          sendLocationUpdate(newLocation.latitude, newLocation.longitude);
        }
      },
      (error) => {
        setError(error.message);
        console.error('Geolocation error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  useEffect(() => {
    if (enabled) {
      // Get initial location
      getCurrentLocation();

      // Set up interval for continuous tracking
      intervalRef.current = setInterval(getCurrentLocation, interval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, interval]);

  return {
    location,
    error,
    getCurrentLocation
  };
}

export default useWebSocket;
