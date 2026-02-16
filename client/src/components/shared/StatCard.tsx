import type { ElementType } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ElementType;
  trend?: string;
  className?: string;
}

export default function StatCard({ title, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <div className={cn('bg-white rounded-2xl border border-border/60 p-6 shadow-sm hover:shadow-md transition-shadow', className)}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-sm text-muted-foreground font-medium">{title}</span>
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
      <div className="text-3xl font-bold tracking-tight">{value}</div>
      {trend && <p className="text-sm text-emerald-600 font-medium mt-2">{trend}</p>}
    </div>
  );
}