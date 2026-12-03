import React, { useState } from 'react';
import { CarFront } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  ...rest
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EBF5F0] via-[#F4F8F5] to-[#FAF8EF] text-[#064B3B] p-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || 'Sarmad Cabs visual'}
      >
        <CarFront className="w-8 h-8 text-[#F39A35] mb-1.5" />
        <span className="text-xs font-semibold tracking-tight line-clamp-2">
          {fallbackTitle || alt || 'Sarmad Cabs'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      {...rest}
    />
  );
};
