import Image from 'next/image';

interface BrandLogoProps {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export function BrandLogo({
  className = 'h-12 w-auto',
  width = 760,
  height = 220,
  priority = false,
}: BrandLogoProps) {
  return (
    <Image
      src="/brand/nextstep-logo.svg"
      alt="NextStep Job Portal"
      width={width}
      height={height}
      priority={priority}
      className={className}
    />
  );
}
