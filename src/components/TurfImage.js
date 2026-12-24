'use client';
import { useState } from 'react';

// Shows the turf photo. If there is no photo, or the URL is not a real image,
// it falls back to a small drawn pitch instead of a broken-image icon.
export default function TurfImage({ src, alt = '', className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed)
    return (
      <div className={`pitch-placeholder ${className}`} role="img" aria-label={alt} />
    );
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
