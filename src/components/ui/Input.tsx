import { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  children?: ReactNode;
  className?: string;
}

export function Input({ className, label, error, variant = 'default', ...props }: any) {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className={cn(
          "text-sm font-medium",
          variant === 'glass' ? "text-white/80" : "text-zinc-700 dark:text-zinc-300"
        )}>
          {label}
        </label>
      )}
      <input
        className={cn(
          "flex h-10 w-full rounded-xl border px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          variant === 'default' && "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300 focus-visible:ring-zinc-950",
          variant === 'glass' && "border-white/20 bg-white/5 backdrop-blur-md text-white placeholder:text-white/40 focus-visible:ring-white/30 focus-visible:ring-offset-0",
          error && "border-red-500 focus-visible:ring-red-500",
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}

export function TextArea({ className, label, error, variant = 'default', ...props }: any) {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className={cn(
          "text-sm font-medium",
          variant === 'glass' ? "text-white/80" : "text-zinc-700 dark:text-zinc-300"
        )}>
          {label}
        </label>
      )}
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-xl border px-3 py-2 text-sm ring-offset-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          variant === 'default' && "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300 focus-visible:ring-zinc-950",
          variant === 'glass' && "border-white/20 bg-white/5 backdrop-blur-md text-white placeholder:text-white/40 focus-visible:ring-white/30 focus-visible:ring-offset-0",
          error && "border-red-500 focus-visible:ring-red-500",
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
