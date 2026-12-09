import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  return (
    <div
      className={`
        bg-[var(--surface)] dark:bg-[var(--surface-strong)]
        border border-[var(--border)] dark:border-[var(--border-strong)]
        rounded-2xl shadow-[0_18px_40px_rgba(15,23,15,0.06)]
        ${paddingClasses[padding]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
