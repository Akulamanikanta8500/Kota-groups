import { useState, useEffect } from 'react';
import { Network } from '@capacitor/network';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    let listenerHandle: { remove: () => Promise<void> } | null = null;

    const updateStatus = (connected: boolean) => {
      setIsOnline((prev) => {
        if (!connected) {
          setWasOffline(true);
        } else if (!prev && connected) {
          setTimeout(() => setWasOffline(false), 3500);
        }
        return connected;
      });
    };

    const handleOnline = () => updateStatus(true);
    const handleOffline = () => updateStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Sync with native Capacitor Network plugin when running inside Android WebView
    Network.getStatus()
      .then((status) => updateStatus(status.connected))
      .catch(() => {});

    Network.addListener('networkStatusChange', (status) => {
      updateStatus(status.connected);
    })
      .then((handle) => {
        listenerHandle = handle;
      })
      .catch(() => {});

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (listenerHandle) {
        listenerHandle.remove().catch(() => {});
      }
    };
  }, []);

  return { isOnline, wasOffline };
}
