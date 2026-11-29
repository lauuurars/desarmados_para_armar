import { forwardRef } from 'react';
import type { StampItem } from '../../data/stamps';

interface StampProps {
  stamp: StampItem;
  showStaticChip: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const Stamp = forwardRef<HTMLElement, StampProps>(function Stamp(
  { stamp, showStaticChip, className = '', style },
  ref
) {
  const positionClass = className.includes('absolute') ? '' : 'relative';

  return (
    <article
      ref={ref}
      aria-label={stamp.label}
      className={`${positionClass} w-full select-none ${className}`}
      style={{
        aspectRatio: '1062 / 622.67',
        ...style,
      }}
    >
      {/* Borde dentado en SVG */}
      <img
        src={stamp.border}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-fill"
      />

      {/* Foto interior con marco crema de 4 px (proporciones exactas de Figma) */}
      <div
        className="absolute overflow-hidden border-cream-text bg-green/20"
        style={{
          left: '4.37%',
          top: '7.81%',
          width: '91.25%',
          height: '84.59%',
          borderWidth: 'clamp(2.5px, 0.31vw, 4.5px)',
          borderStyle: 'solid',
        }}
      >
        <img
          src={stamp.photo}
          alt={stamp.alt}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Chip fijo para táctil y prefers-reduced-motion */}
      {showStaticChip && (
        <span
          className="pointer-events-none absolute inline-flex h-[36px] items-center justify-center rounded-[20px] px-5 font-body font-semibold text-cream-text shadow-sm md:h-[45px] md:px-6"
          style={{
            backgroundColor: stamp.color,
            left: stamp.staticChipPos.left,
            top: stamp.staticChipPos.top,
            fontSize: 'var(--text-chip)',
            transform: 'rotate(0.5deg)',
          }}
        >
          {stamp.label}
        </span>
      )}
    </article>
  );
});
