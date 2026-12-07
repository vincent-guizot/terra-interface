import React from 'react';
import { cn } from '../../lib/utils.js';

/** Standard themed card used across all pages. */
export default function TerraCard({ as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag
      className={cn(
        'rounded-md border border-[hsl(var(--foreground)/0.1)] bg-card/95 p-5 shadow-sm backdrop-blur-sm',
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
