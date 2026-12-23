'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';

export default function Gallery({ images, name }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const current = images[index];
  const step = (by) => setIndex((i) => (i + by + images.length) % images.length);
  const label = (image, i) => image.caption || `${name} screenshot ${i + 1}`;

  return (
    <>
      <div className='film'>
        {images.map((image, i) => (
          <figure key={image.src} style={{ '--ratio': image.width / image.height }}>
            <button
              onClick={() => {
                setIndex(i);
                dialog.current.showModal();
              }}
            >
              <Image
                src={image.src}
                width={image.width}
                height={image.height}
                alt={label(image, i)}
                sizes='(max-width: 760px) 86vw, 900px'
              />
            </button>
            {image.caption && <figcaption dir='auto'>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        className='lightbox'
        aria-label={`${name} screenshots`}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        <Image
          key={current.src}
          src={current.src}
          width={current.width}
          height={current.height}
          alt={label(current, index)}
          sizes='100vw'
        />
        <div>
          {images.length > 1 && <button onClick={() => step(-1)}>Previous</button>}
          <span>{index + 1} of {images.length}</span>
          {images.length > 1 && <button onClick={() => step(1)}>Next</button>}
          <button onClick={() => dialog.current.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
