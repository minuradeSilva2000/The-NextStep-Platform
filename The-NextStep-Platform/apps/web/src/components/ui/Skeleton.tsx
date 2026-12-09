import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number;
  circle?: boolean;
  height?: string | number;
  width?: string | number;
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ count = 1, circle = false, height, width, className = '', ...props }, ref) => {
    const skeletons = Array.from({ length: count });
    const heightClass = typeof height === 'number' ? `h-${height}` : height || 'h-12';
    const widthClass = typeof width === 'number' ? `w-${width}` : width || 'w-full';

    return (
      <>
        {skeletons.map((_, i) => (
          <div
            key={i}
            ref={ref}
            className={`
              ${widthClass} ${heightClass}
              ${circle ? 'rounded-full' : 'rounded-md'}
              bg-gray-300 dark:bg-gray-600 
              animate-pulse
              ${count > 1 && i < count - 1 ? 'mb-2' : ''}
              ${className}
            `}
            {...props}
          />
        ))}
      </>
    );
  }
);

Skeleton.displayName = 'Skeleton';
