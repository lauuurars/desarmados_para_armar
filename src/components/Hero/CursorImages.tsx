import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_GALLERY_LABEL, HERO_IMAGES } from '../../data/heroImages';

gsap.registerPlugin(ScrollTrigger);

const CYCLE_MS = 400;
const LERP = 0.12;
const IDLE_HIDE_MS = 1200;

interface CursorImagesProps {
  sectionRef: RefObject<HTMLElement | null>;
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
}

export function CursorImages({
  sectionRef,
  isFinePointer,
  prefersReducedMotion,
}: CursorImagesProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;

    // Mostrar siempre la primera imagen en reposo
    const showIndex = (idx: number) => {
      imgRefs.current.forEach((img, i) => {
        if (img) {
          img.style.opacity = i === idx ? '1' : '0';
        }
      });
    };
    showIndex(0);

    if (!isFinePointer || prefersReducedMotion) {
      gsap.set(frame, { x: 0, y: 0, scale: 1, opacity: 1 });
      return;
    }

    let isFollowing = false;
    let isHiddenBySection2 = false;
    let activeIndex = 0;
    let cycleTimer: number | null = null;
    let idleTimer: number | null = null;
    let rafId: number | null = null;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    // Posición de reposo relativa a la sección
    const getRestOrigin = () => {
      const sectionRect = section.getBoundingClientRect();
      const frameRect = frame.getBoundingClientRect();
      // Restamos el desplazamiento actual para obtener el origen de reposo real
      return {
        x: frameRect.left - sectionRect.left - currentX + frame.offsetWidth / 2,
        y: frameRect.top - sectionRect.top - currentY + frame.offsetHeight / 2,
      };
    };

    const stopCycle = () => {
      if (cycleTimer !== null) {
        window.clearInterval(cycleTimer);
        cycleTimer = null;
      }
    };

    const startCycle = () => {
      if (cycleTimer !== null) return;
      cycleTimer = window.setInterval(() => {
        activeIndex = (activeIndex + 1) % HERO_IMAGES.length;
        showIndex(activeIndex);
      }, CYCLE_MS);
    };

    const returnToRest = () => {
      if (isHiddenBySection2) return;
      isFollowing = false;
      stopCycle();
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
      targetX = 0;
      targetY = 0;
      activeIndex = 0;
      showIndex(0);
      gsap.to(frame, {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const hideBehindSection2 = () => {
      if (isHiddenBySection2) return;
      isHiddenBySection2 = true;
      isFollowing = false;
      stopCycle();
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
      // Congela el desplazamiento actual para que se desvanezca en su sitio sin volver al origen fijo
      targetX = currentX;
      targetY = currentY;
      gsap.to(frame, {
        opacity: 0,
        scale: 0.92,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const showInSection1 = () => {
      if (!isHiddenBySection2) return;
      isHiddenBySection2 = false;
      isFollowing = false;
      stopCycle();
      currentX = 0;
      currentY = 0;
      targetX = 0;
      targetY = 0;
      activeIndex = 0;
      showIndex(0);
      gsap.fromTo(
        frame,
        { x: 0, y: 0, scale: 0.94, opacity: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        }
      );
    };

    const tick = () => {
      currentX += (targetX - currentX) * LERP;
      currentY += (targetY - currentY) * LERP;

      if (
        !isFollowing &&
        Math.abs(currentX) < 0.2 &&
        Math.abs(currentY) < 0.2
      ) {
        currentX = 0;
        currentY = 0;
        gsap.set(frame, { x: 0, y: 0 });
        rafId = null;
        return;
      }

      gsap.set(frame, { x: currentX, y: currentY });
      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const rootsEl = document.getElementById('raices');

    const isNearSection2 = () => {
      if (!rootsEl) return false;
      const rootsTop = rootsEl.getBoundingClientRect().top;
      const frameBottom = frame.getBoundingClientRect().bottom;
      return rootsTop <= window.innerHeight * 0.5 || frameBottom >= rootsTop - 24;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (isHiddenBySection2) {
        if (!isNearSection2()) {
          isHiddenBySection2 = false;
        } else {
          return;
        }
      }

      const sectionRect = section.getBoundingClientRect();
      const restCenter = getRestOrigin();
      const pointerRelX = event.clientX - sectionRect.left;
      const pointerRelY = event.clientY - sectionRect.top;

      targetX = pointerRelX - restCenter.x;
      targetY = pointerRelY - restCenter.y;

      if (!isFollowing) {
        isFollowing = true;
        // Entrada suave scale 0.6 -> 1 con fade en 250 ms
        gsap.fromTo(
          frame,
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
          }
        );
        startCycle();
      }

      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      idleTimer = window.setTimeout(returnToRest, IDLE_HIDE_MS);

      ensureLoop();
    };

    const handlePointerLeave = (event: PointerEvent) => {
      const sectionRect = section.getBoundingClientRect();
      // Si el puntero sale hacia abajo cerca del fondo verde de la sección 2, desvanecer en su sitio
      if (event.clientY >= sectionRect.bottom - 6 && isNearSection2()) {
        hideBehindSection2();
        return;
      }
      if (isFollowing) {
        returnToRest();
        ensureLoop();
      }
    };

    const section2Trigger = rootsEl
      ? ScrollTrigger.create({
          trigger: rootsEl,
          start: 'top bottom',
          end: 'top top',
          onUpdate: () => {
            if (isNearSection2()) {
              hideBehindSection2();
            } else {
              const rootsTop = rootsEl.getBoundingClientRect().top;
              const frameBottom = frame.getBoundingClientRect().bottom;
              if (
                rootsTop > window.innerHeight * 0.55 &&
                frameBottom < rootsTop - 48
              ) {
                showInSection1();
              }
            }
          },
          onLeave: hideBehindSection2,
          onLeaveBack: showInSection1,
        })
      : null;

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      section2Trigger?.kill();
      stopCycle();
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      gsap.killTweensOf(frame);
    };
  }, [sectionRef, isFinePointer, prefersReducedMotion]);

  return (
    <div
      ref={frameRef}
      role="img"
      aria-label={HERO_GALLERY_LABEL}
      className="pointer-events-none absolute z-10 overflow-hidden bg-cream shadow-sm will-change-transform max-md:left-5 max-md:top-[96px] md:left-[var(--hero-photo-left)] md:top-[var(--hero-photo-top)]"
      style={{
        width: 'var(--hero-photo-size)',
        height: 'var(--hero-photo-height)',
      }}
    >
      {HERO_IMAGES.map((image, index) => (
        <img
          key={image.src}
          ref={(el) => {
            imgRefs.current[index] = el;
          }}
          src={image.src}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full select-none object-cover"
          style={{ opacity: index === 0 ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
