import { useState } from 'react';

interface ShowcaseImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function ShowcaseImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Vivek Footwear',
  priority = false,
}: ShowcaseImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE9DF] via-[#E3DACB] to-[#D6C7B0] text-[#141413] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#9E7E49]"
        >
          <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeWidth="1" />
          <path
            d="M11 22.5C13.5 18 16.5 14 25 14C23.5 17.5 22 20.5 22 22.5H11Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
        <span className="font-serif text-lg tracking-wide text-[#141413]">{fallbackTitle}</span>
        <span className="mt-1 text-xs text-[#6E665C]">Atelier Archive Photograph</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
