'use client';

import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface AtlasImageProps {
  src: string;
  alt: string;
  className?: string;
  blendOnPaper?: boolean;
  priority?: boolean;
}

export default function AtlasImage({
  src,
  alt,
  className = '',
  blendOnPaper = false,
  priority = false,
}: AtlasImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-paper-deep text-forest-soft gap-2 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 text-pea" strokeWidth={1.6} />
        <span className="text-xs font-medium text-forest-soft px-2 text-center">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${blendOnPaper ? 'mix-blend-multiply' : ''} ${className}`}
    />
  );
}
