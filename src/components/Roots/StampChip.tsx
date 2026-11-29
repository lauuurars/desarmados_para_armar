import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { StampItem } from '../../data/stamps';

const CHIP_LERP = 0.2;
const OFFSET_X = 18;
const OFFSET_Y = 18;

interface StampChipProps {
  stamp: StampItem;
  visible: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

export function StampChip({ stamp, visible, pointerRef }: StampChipProps) {
  const chipRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: 0, y: 0, initialized: false });

  // Animación de entrada y salida (scale 0.8 -> 1 y fade en 200 ms)
  useEffect(() => {
    const el = chipRef.current;
    if (!el) return;

    if (visible) {
      if (!posRef.current.initialized) {
        posRef.current.x = pointerRef.current.x + OFFSET_X;
        posRef.current.y = pointerRef.current.y + OFFSET_Y;
        posRef.current.initialized = true;
        gsap.set(el, { x: posRef.current.x, y: posRef.current.y });
      }
      gsap.to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    } else {
      posRef.current.initialized = false;
      gsap.to(el, {
        opacity: 0,
        scale: 0.8,
        duration: 0.2,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
  }, [visible, pointerRef]);

  // Seguimiento suave del cursor con lerp ≈ 0.2
  useEffect(() => {
    const el = chipRef.current;
    if (!el || !visible) return;

    let rafId = 0;

    const tick = () => {
      const targetX = pointerRef.current.x + OFFSET_X;
      const targetY = pointerRef.current.y + OFFSET_Y;

      posRef.current.x += (targetX - posRef.current.x) * CHIP_LERP;
      posRef.current.y += (targetY - posRef.current.y) * CHIP_LERP;

      gsap.set(el, {
        x: posRef.current.x,
        y: posRef.current.y,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [visible, pointerRef]);

  return (
    <div
      ref={chipRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 will-change-transform"
      style={{ opacity: 0, transform: 'scale(0.8)' }}
    >
      <div
        className="inline-flex h-[45px] items-center justify-center whitespace-nowrap rounded-[20px] px-6 font-body text-[23px] font-semibold leading-none text-cream-text shadow-md transition-colors duration-200"
        style={{
          backgroundColor: stamp.color,
          transform: 'rotate(0.5deg)',
        }}
      >
        {stamp.label}
      </div>
    </div>
  );
}
