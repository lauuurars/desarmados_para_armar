import { useRef } from 'react';
import { SITE_COPY } from '../../data/copy';
import { StampStack } from './StampStack';

interface RootsProps {
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
}

export function Roots({ isFinePointer, prefersReducedMotion }: RootsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="raices"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] w-full flex-col items-center justify-start overflow-hidden bg-green px-5 pb-10 pt-[108px] text-cream-text md:justify-center md:px-10 md:pb-12 md:pt-[108px]"
    >
      <div className="mx-auto flex w-full max-w-[1512px] flex-col items-center">
        <h2
          className="text-center font-display font-normal tracking-[-0.1em] text-cream-text"
          style={{
            fontSize: 'var(--text-roots-title)',
            lineHeight: 'var(--leading-roots-title)',
          }}
        >
          {SITE_COPY.roots.title}
        </h2>

        <p
          className="mt-3 max-w-[468px] text-center font-body font-normal leading-[1.32] text-cream-text md:mt-4"
          style={{ fontSize: 'var(--text-roots-body)' }}
        >
          {SITE_COPY.roots.bodyPrefix}
          <em className="font-medium italic">{SITE_COPY.roots.bodyItalic}</em>
        </p>

        <div className="mt-6 w-full md:mt-7">
          <StampStack
            pinTriggerRef={sectionRef}
            isFinePointer={isFinePointer}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      </div>
    </section>
  );
}
