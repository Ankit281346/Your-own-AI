import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'interactive' | 'flat';
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-dark-900 border border-slate-800/80 rounded-xl shadow-lg',
    glass: 'bg-dark-900/70 backdrop-blur-md border border-slate-800/60 rounded-xl shadow-xl',
    interactive:
      'bg-dark-900/90 border border-slate-800 rounded-xl hover:border-slate-700 hover:shadow-xl transition-all duration-200 cursor-pointer',
    flat: 'bg-dark-950 border border-slate-850 rounded-xl',
  };

  return (
    <div
      className={twMerge(clsx('p-5 overflow-hidden', variantStyles[variant], className))}
      {...props}
    >
      {children}
    </div>
  );
};
