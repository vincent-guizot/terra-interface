import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-foreground text-primary-foreground hover:bg-primary',
        secondary:
          'border-transparent bg-secondary text-foreground hover:bg-secondary',
        destructive:
          'border-transparent bg-red-500 text-primary-foreground hover:bg-red-600',
        outline:
          'border-[hsl(var(--foreground)/0.18)] text-foreground bg-card',
        live:
          'border-border bg-secondary text-foreground font-bold',
        manual:
          'border-sky-300 bg-sky-50 text-sky-800 font-bold',
        estimated:
          'border-amber-300 bg-amber-50 text-amber-800 font-bold',
        demo:
          'border-purple-300 bg-purple-50 text-purple-800 font-bold',
        lime:
          'border-border bg-secondary text-foreground font-bold',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
