'use client';
import { useRef } from 'react';

// Letters near the pointer widen while the rest narrow, using the font's width axis.
export default function StretchName({ name }) {
  const root = useRef(null);
  const words = name.split(' ').slice(0, 2);

  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = [...root.current.querySelectorAll('i')];
    const pull = letters.map((el) => {
      const box = el.getBoundingClientRect();
      const distance = (event.clientX - box.left - box.width / 2) / (box.width * 1.6);
      return Math.exp(-distance * distance);
    });
    const mean = pull.reduce((a, b) => a + b, 0) / pull.length;
    letters.forEach((el, i) => {
      const width = Math.max(55, Math.min(150, 90 + (pull[i] - mean) * 62));
      el.style.fontVariationSettings = `"wdth" ${width.toFixed(0)}`;
    });
  };
  const reset = () =>
    root.current.querySelectorAll('i').forEach((el) => {
      el.style.fontVariationSettings = '';
    });

  return (
    <h1 ref={root} className='stretch' aria-label={name} onPointerMove={onPointerMove} onPointerLeave={reset}>
      {words.map((word) => (
        <span key={word} aria-hidden='true'>
          {[...word].map((letter, i) => <i key={i}>{letter}</i>)}
        </span>
      ))}
    </h1>
  );
}
