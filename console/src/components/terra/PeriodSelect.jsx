import React from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';

/** Static period pill used in page headers ("This Month"). */
export default function PeriodSelect({ label = 'This Month' }) {
  return (
    <span className="inline-flex items-center gap-2.5 rounded-2xl bg-card px-4 py-2.5 text-sm font-bold text-foreground shadow-sm ring-1 ring-border">
      <CalendarDays className="h-4 w-4 text-muted-foreground" />
      {label}
      <ChevronDown className="h-4 w-4 text-muted-foreground" />
    </span>
  );
}
