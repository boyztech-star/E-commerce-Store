import {useState} from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  tintOverlay?: string;
  eager?: boolean;
}

export function ProductImage({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
  tintOverlay,
  eager = false,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-studio text-ink-muted p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-50"
        >
          <rect x="6" y="8" width="24" height="20" stroke="currentColor" strokeWidth="1.25" />
          <path d="M10 23L15 17L20 22L24 18L26 23" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="13.5" cy="13.5" r="1.5" fill="currentColor" />
        </svg>
        {title && <span className="font-display text-lg tracking-wide text-ink">{title}</span>}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-studio ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
      />
      {tintOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 mix-blend-multiply"
          style={{backgroundColor: tintOverlay}}
        />
      )}
    </div>
  );
}
