import { cn } from '@/lib/utils';

export default function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16', className)}>
      <div className="relative">
        <div className="h-12 w-12 rounded-full border-[3px] border-primary/20" />
        <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-[3px] border-transparent border-t-primary animate-spin" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}