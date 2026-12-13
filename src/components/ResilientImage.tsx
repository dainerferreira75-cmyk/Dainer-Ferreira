import type { ReactNode } from 'react';
import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackIcon?: ReactNode;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackIcon,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 text-slate-600 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackIcon}
        <span className="text-sm font-medium text-slate-700">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
