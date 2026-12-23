import Image from 'next/image';

// Frames a screenshot by its shape: tall = phone, wide = browser, else plain.
export function deviceKind(image) {
  const ratio = image.width / image.height;
  if (ratio < 0.7) return 'phone';
  return ratio > 1.3 ? 'browser' : 'plain';
}

export default function Device({ image, alt, sizes, priority }) {
  if (!image) return null;
  return (
    <span className={`device ${deviceKind(image)}`}>
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={alt}
        sizes={sizes}
        priority={priority}
      />
    </span>
  );
}
