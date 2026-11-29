import { useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { STAMPS } from '../../data/stamps';
import { Stamp } from './Stamp';
import { StampChip } from './StampChip';

gsap.registerPlugin(ScrollTrigger);

interface StampStackProps {
  pinTriggerRef: RefObject<HTMLElement | null>;
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
}

export function StampStack({
  pinTriggerRef,
  isFinePointer,
  prefersReducedMotion,
}: StampStackProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const stampRefs = useRef<(HTMLElement | null)[]>([]);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [frontIndex, setFrontIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const showFloatingChip = isFinePointer && !prefersReducedMotion;
  const showStaticChip = !showFloatingChip;

  useGSAP(
    () => {
      if (prefersReducedMotion) return;

      const triggerEl = pinTriggerRef.current;
      const s0 = stampRefs.current[0];
      const s1 = stampRefs.current[1];
      const s2 = stampRefs.current[2];
      if (!triggerEl || !s0 || !s1 || !s2) return;

      const peek = () => {
        const val = parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            '--stamp-peek-step'
          )
        );
        return Number.isFinite(val) ? val : 16.5;
      };

      const scale1 = STAMPS[1].figmaScale;
      const scale2 = STAMPS[2].figmaScale;

      gsap.set(s0, {
        y: 0,
        scale: 1,
        rotation: 0,
        transformOrigin: 'center top',
      });
      gsap.set(s1, {
        y: () => -peek(),
        scale: scale1,
        rotation: 0,
        transformOrigin: 'center top',
      });
      gsap.set(s2, {
        y: () => -peek() * 2,
        scale: scale2,
        rotation: 0,
        transformOrigin: 'center top',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const nextFront = p < 0.35 ? 0 : p < 0.82 ? 1 : 2;
            setFrontIndex((prev) => (prev === nextFront ? prev : nextFront));
          },
        },
      });

      // Salida 1: Educación baja; Comunidad pasa al frente; Territorio sube un nivel
      tl.to(
        s0,
        {
          y: () => window.innerHeight * 1.15,
          rotation: 1.5,
          ease: 'power2.inOut',
          duration: 1,
        },
        0
      )
        .to(
          s1,
          {
            y: 0,
            scale: 1,
            ease: 'power2.inOut',
            duration: 1,
          },
          0
        )
        .to(
          s2,
          {
            y: () => -peek(),
            scale: scale1,
            ease: 'power2.inOut',
            duration: 1,
          },
          0
        );

      // Salida 2: Comunidad baja; Territorio pasa al frente y se queda
      tl.to(
        s1,
        {
          y: () => window.innerHeight * 1.15,
          rotation: -1.5,
          ease: 'power2.inOut',
          duration: 1,
        },
        1
      ).to(
        s2,
        {
          y: 0,
          scale: 1,
          ease: 'power2.inOut',
          duration: 1,
        },
        1
      );
    },
    { scope: stackRef, dependencies: [prefersReducedMotion] }
  );

  // Modo accesible: prefers-reduced-motion -> columna vertical sin pin ni chip flotante
  if (prefersReducedMotion) {
    return (
      <div
        ref={stackRef}
        className="mx-auto flex w-full flex-col items-center gap-10 pb-16"
        style={{ maxWidth: 'var(--stamp-max-width)' }}
      >
        {STAMPS.map((stamp) => (
          <Stamp key={stamp.id} stamp={stamp} showStaticChip={true} />
        ))}
      </div>
    );
  }

  return (
    <>
      <div
        ref={stackRef}
        onPointerEnter={(event) => {
          if (!showFloatingChip) return;
          pointerRef.current.x = event.clientX;
          pointerRef.current.y = event.clientY;
          setIsHovering(true);
        }}
        onPointerMove={(event) => {
          if (!showFloatingChip) return;
          pointerRef.current.x = event.clientX;
          pointerRef.current.y = event.clientY;
        }}
        onPointerLeave={() => {
          if (!showFloatingChip) return;
          setIsHovering(false);
        }}
        className="relative mx-auto w-full"
        style={{
          maxWidth: 'var(--stamp-max-width)',
          marginTop: 'calc(var(--stamp-peek-step) * 2)',
        }}
      >
        {/* Espaciador con aspect-ratio exacto para dar altura al mazo */}
        <div
          aria-hidden="true"
          className="w-full"
          style={{ aspectRatio: '1062 / 622.67' }}
        />

        {/* Renderizamos de atrás hacia adelante para orden visual claro */}
        {[...STAMPS].reverse().map((stamp) => {
          const stackIndex = STAMPS.findIndex((s) => s.id === stamp.id);
          const zIndex = STAMPS.length - stackIndex;
          return (
            <Stamp
              key={stamp.id}
              ref={(el) => {
                stampRefs.current[stackIndex] = el;
              }}
              stamp={stamp}
              showStaticChip={showStaticChip}
              className="absolute inset-0 will-change-transform"
              style={{ zIndex }}
            />
          );
        })}
      </div>

      {showFloatingChip && (
        <StampChip
          stamp={STAMPS[frontIndex]}
          visible={isHovering}
          pointerRef={pointerRef}
        />
      )}
    </>
  );
}
