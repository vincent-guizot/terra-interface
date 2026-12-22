import React from 'react';
import { Sprout } from 'lucide-react';

export default function PageLoading({ message = 'Loading Homestead Module...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-center animate-in fade-in duration-300">
      <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-secondary border border-border">
        <Sprout className="w-7 h-7 text-primary animate-pulse" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
        </span>
      </div>
      <p className="text-sm font-semibold text-foreground">{message}</p>
      <p className="text-xs text-muted-foreground">Vincent's Farm (300 m²)</p>
    </div>
  );
}
