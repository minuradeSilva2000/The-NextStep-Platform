import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  isLoading?: boolean;
}

const variantClasses = {
  primary:
    'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] shadow-sm hover:shadow-md focus-visible:ring-[var(--ring)]',
  secondary:
    'bg-[var(--surface-strong)] text-[var(--foreground)] hover:bg-[var(--border)] shadow-sm hover:shadow-md focus-visible:ring-[var(--ring)]',
  outline:
    'border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface-muted)] focus-visible:ring-[var(--ring)]',
  ghost:
    'text-[var(--foreground)] hover:bg-[var(--surface-muted)] focus-visible:ring-[var(--ring)]',
  danger:
    'bg-[var(--danger)] text-white hover:brightness-95 shadow-sm hover:shadow-md focus-visible:ring-[var(--ring)]',
  success:
    'bg-[var(--success)] text-white hover:brightness-95 shadow-sm hover:shadow-md focus-visible:ring-[var(--ring)]',
  warning:
    'bg-[var(--warning)] text-[#1f1a12] hover:brightness-95 shadow-sm hover:shadow-md focus-visible:ring-[var(--ring)]',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  isLoading = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl font-medium text-(--foreground) transition-colors duration-150
        disabled:opacity-50 disabled:cursor-not-allowed
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg
          className="animate-spin h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      )}
      {icon && iconPosition === 'left' && !isLoading && icon}
      {children}
      {icon && iconPosition === 'right' && !isLoading && icon}
    </button>
  );
}
