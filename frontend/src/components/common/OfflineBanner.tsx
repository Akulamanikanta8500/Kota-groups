import React from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

export const OfflineBanner: React.FC = () => {
  const { isOnline, wasOffline } = useNetworkStatus();

  if (isOnline && !wasOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 border-b transition-colors z-50 ${
        isOnline
          ? 'bg-emerald-900 text-emerald-100 border-emerald-500/40'
          : 'bg-amber-950 text-amber-200 border-amber-500/60'
      }`}
    >
      {isOnline ? (
        <>
          <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Internet connection restored — All KOTA GROUP INDIA services are synchronized.</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            No internet connection — Viewing cached KOTA GROUP INDIA app data. Live sharing requires connectivity.
          </span>
        </>
      )}
    </div>
  );
};
