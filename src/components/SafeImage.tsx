import React, { useState } from 'react';
import { Package, Utensils, Sprout, ChefHat } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  categoryHint?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  categoryHint = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    const lower = categoryHint.toLowerCase();
    let bg = 'bg-emerald-50 text-emerald-700';
    let Icon = Sprout;

    if (lower.includes('pokok') || lower.includes('beras') || lower.includes('minyak')) {
      bg = 'bg-amber-50 text-amber-700';
      Icon = Package;
    } else if (lower.includes('daging') || lower.includes('protein') || lower.includes('telur')) {
      bg = 'bg-orange-50 text-orange-700';
      Icon = Utensils;
    } else if (lower.includes('pelengkap') || lower.includes('bumbu')) {
      bg = 'bg-sky-50 text-sky-700';
      Icon = ChefHat;
    }

    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center ${bg} select-none`}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-6 h-6 shrink-0" />
        {fallbackLabel && (
          <span className="mt-1 text-[10px] font-semibold px-1 truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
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
    />
  );
};
