import React from 'react';
import { Coins } from 'lucide-react';

export default function LoadingSpinner({ message = 'Loading market telemetry...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
        <Coins className="w-6 h-6 text-amber-400 absolute animate-pulse" />
      </div>
      <p className="text-sm font-medium text-slate-400 font-mono tracking-wide animate-pulse">
        {message}
      </p>
    </div>
  );
}
