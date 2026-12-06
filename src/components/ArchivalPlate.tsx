import { useEffect, useState } from 'react';
import observatoryPlate from '../assets/images/editorial_observatory_plate_1796572351016.jpg';
import cabinetPlate from '../assets/images/cabinet_curiosities_plate_1796572351082.jpg';

interface ArchivalPlateProps {
  src?: string;
  alt: string;
  fallbackVariant?: 'observatory' | 'cabinet';
  caption?: string;
  aspectClassName?: string;
  className?: string;
}

const FALLBACK_ASSETS: Record<'observatory' | 'cabinet', string> = {
  observatory: observatoryPlate,
  cabinet: cabinetPlate,
};

export function ArchivalPlate({
  src,
  alt,
  fallbackVariant = 'observatory',
  caption,
  aspectClassName = 'aspect-[4/3]',
  className = '',
}: ArchivalPlateProps) {
  const [hasError, setHasError] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const fallbackPath = FALLBACK_ASSETS[fallbackVariant];
  const activeSrc = !hasError && src ? src : fallbackPath;

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className={`relative overflow-hidden bg-surface-subtle border border-hairline rounded-md ${aspectClassName}`}>
        {!fallbackFailed ? (
          <img
            src={activeSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => {
              if (!hasError && src) {
                setHasError(true);
              } else {
                setFallbackFailed(true);
              }
            }}
            className="w-full h-full object-cover transition-transform duration-300 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-surface-subtle">
            <svg
              className="w-10 h-10 text-ink-subtle mb-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <ellipse cx="12" cy="12" rx="9" ry="3.5" />
              <line x1="12" y1="3" x2="12" y2="21" />
            </svg>
            <p className="font-serif text-base text-ink max-w-xs">{alt}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-ink-subtle leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
