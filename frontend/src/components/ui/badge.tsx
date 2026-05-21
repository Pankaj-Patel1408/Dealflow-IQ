import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-all',
  {
    variants: {
      variant: {
        default: 'bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30',
        success: 'bg-green-500/15 text-green-400 ring-1 ring-green-500/30',
        warning: 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30',
        danger: 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30',
        purple: 'bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30',
        outline: 'ring-1 ring-border text-text-muted',
        secondary: 'bg-surface-2 text-text-subtle ring-1 ring-border',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
