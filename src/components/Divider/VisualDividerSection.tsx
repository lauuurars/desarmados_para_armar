import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SECTION_7_DATA } from '../../data/section7';

gsap.registerPlugin(ScrollTrigger);

// Constantes configurables de la sección 7 (divisor visual)
const PIN_VH = 2;
const SCRUB = 0.8;
const PARALLAX = 1;
const IDLE_FLOAT = true;
const DIAGONAL = { xVw: -30, yVh: -14 };
const MOBILE_BREAKPOINT = 900;

interface VisualDividerSectionProps {
  prefersReducedMotion: boolean;
}

export function VisualDividerSection({
  prefersReducedMotion,
}: VisualDividerSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= MOBILE_BREAKPOINT;
  });

  // Refs de entrada diagonal (escritorio)
  const photoMoveRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoClipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shapeMoveRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Wrappers de desplazamiento diagonal continuo (parallax)
  const photoDriftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shapeDriftRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Imágenes interiores de formas para flotación sutil
  const shapeFloatRefs = useRef<(HTMLImageElement | null)[]>([]);

  // Refs móviles
  const mobileRowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const update = () => {
      setIsMobile(mq.matches);
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const imgs = Array.from(section.querySelectorAll('img'));
    let loaded = 0;
    const onLoad = () => {
      loaded += 1;
      if (loaded >= imgs.length) ScrollTrigger.refresh();
    };
    imgs.forEach((img) => {
      if (img.complete) loaded += 1;
      else img.addEventListener('load', onLoad, { once: true });
    });
    if (loaded >= imgs.length) ScrollTrigger.refresh();
    return () => {
      imgs.forEach((img) => img.removeEventListener('load', onLoad));
    };
  }, [isMobile]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      // MÓVIL (<= 900 px): sin pin, zigzag con entrada desde izquierda (x -40px + fade)
      if (isMobile) {
        const rows = mobileRowRefs.current.filter(
          (el): el is HTMLDivElement => el !== null
        );
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { x: -40, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 86%',
                end: 'clamp(top 56%)',
                scrub: SCRUB,
              },
            }
          );
        });
        return;
      }

      // ESCRITORIO (> 900 px): escenario pinned ~200vh con un solo timeline scrubbed
      const diagX = () => (window.innerWidth * DIAGONAL.xVw) / 100;
      const diagY = () => (window.innerHeight * DIAGONAL.yVh) / 100;

      const { shapes } = SECTION_7_DATA;

      // Estados iniciales explícitos
      photoMoveRefs.current.forEach((el) => {
        if (el) gsap.set(el, { x: diagX, y: diagY });
      });
      photoClipRefs.current.forEach((el) => {
        if (el) gsap.set(el, { clipPath: 'inset(0% 100% 0% 0%)' });
      });
      photoImgRefs.current.forEach((el) => {
        if (el) gsap.set(el, { scale: 1.12 });
      });

      if (shapeMoveRefs.current[0]) {
        gsap.set(shapeMoveRefs.current[0], {
          x: () => diagX() * 1.18,
          y: () => diagY() * 1.18,
          rotation: -25,
          scale: 0.5,
          opacity: 0,
        });
      }
      if (shapeMoveRefs.current[1]) {
        gsap.set(shapeMoveRefs.current[1], {
          x: () => diagX() * 0.9,
          y: () => diagY() * 0.9,
          rotation: shapes.yellowLeaf.rotation - 30,
          scale: 0.6,
          opacity: 0,
        });
      }
      if (shapeMoveRefs.current[2]) {
        gsap.set(shapeMoveRefs.current[2], {
          x: () => diagX() * 0.9,
          y: () => diagY() * 0.9,
          rotation: shapes.orangeBlob.rotation - 40,
          scale: 0.6,
          opacity: 0,
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * PIN_VH)}`,
          pin: true,
          scrub: SCRUB,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Timeline normalizado en 10 unidades (0 → 100 %):
      // 1. 0–35 % (0 → 3.5): gota roja + foto 1
      if (shapeMoveRefs.current[0]) {
        tl.to(
          shapeMoveRefs.current[0],
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 2.3,
            ease: 'power2.out',
          },
          0
        );
      }
      if (photoMoveRefs.current[0] && photoClipRefs.current[0] && photoImgRefs.current[0]) {
        tl.to(
          photoMoveRefs.current[0],
          { x: 0, y: 0, duration: 3.2, ease: 'power2.out' },
          0.3
        )
          .to(
            photoClipRefs.current[0],
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 3.0,
              ease: 'power2.out',
            },
            0.3
          )
          .to(
            photoImgRefs.current[0],
            { scale: 1, duration: 3.2, ease: 'power2.out' },
            0.3
          );
      }

      // 2. 30–65 % (3.0 → 6.5): foto 2 + hoja amarilla por encima de su esquina
      if (photoMoveRefs.current[1] && photoClipRefs.current[1] && photoImgRefs.current[1]) {
        tl.to(
          photoMoveRefs.current[1],
          { x: 0, y: 0, duration: 3.1, ease: 'power2.out' },
          3.0
        )
          .to(
            photoClipRefs.current[1],
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 2.9,
              ease: 'power2.out',
            },
            3.0
          )
          .to(
            photoImgRefs.current[1],
            { scale: 1, duration: 3.1, ease: 'power2.out' },
            3.0
          );
      }
      if (shapeMoveRefs.current[1]) {
        tl.to(
          shapeMoveRefs.current[1],
          {
            x: 0,
            y: 0,
            rotation: shapes.yellowLeaf.rotation,
            scale: 1,
            opacity: 1,
            duration: 2.7,
            ease: 'power2.out',
          },
          3.8
        );
      }

      // 3. 60–95 % (6.0 → 9.5): foto 3 + mancha naranja
      if (photoMoveRefs.current[2] && photoClipRefs.current[2] && photoImgRefs.current[2]) {
        tl.to(
          photoMoveRefs.current[2],
          { x: 0, y: 0, duration: 3.1, ease: 'power2.out' },
          6.0
        )
          .to(
            photoClipRefs.current[2],
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 2.9,
              ease: 'power2.out',
            },
            6.0
          )
          .to(
            photoImgRefs.current[2],
            { scale: 1, duration: 3.1, ease: 'power2.out' },
            6.0
          );
      }
      if (shapeMoveRefs.current[2]) {
        tl.to(
          shapeMoveRefs.current[2],
          {
            x: 0,
            y: 0,
            rotation: shapes.orangeBlob.rotation,
            scale: 1,
            opacity: 1,
            duration: 2.9,
            ease: 'power2.out',
          },
          6.6
        );
      }

      // Movimiento diagonal continuo (PARALLAX): termina exacto en (0, 0) al llegar al hold final
      if (PARALLAX > 0) {
        const photoDx = () => window.innerWidth * 0.03 * PARALLAX;
        const photoDy = () => window.innerHeight * 0.015 * PARALLAX;

        photoDriftRefs.current.forEach((el, idx) => {
          if (!el) return;
          const startAt = idx * 3.0;
          tl.fromTo(
            el,
            { x: () => -photoDx(), y: () => -photoDy() },
            {
              x: 0,
              y: 0,
              duration: 9.5 - startAt,
              ease: 'none',
            },
            startAt
          );
        });

        shapeDriftRefs.current.forEach((el, idx) => {
          if (!el) return;
          const startAt = idx === 0 ? 0 : idx === 1 ? 3.5 : 6.4;
          tl.fromTo(
            el,
            { x: () => -photoDx() * 1.6, y: () => -photoDy() * 1.6 },
            {
              x: 0,
              y: 0,
              duration: 9.5 - startAt,
              ease: 'none',
            },
            startAt
          );
        });
      }

      // 4. Hold final (95–100 %) antes de soltar el pin
      tl.to({}, { duration: 0.5 }, 9.5);

      // Flotación sutil en reposo (±4 px, ±2°, 8 s)
      if (IDLE_FLOAT) {
        const floatConfigs = [
          { y: 4, rot: 2, dur: 7.8, delay: 0 },
          { y: -4, rot: -2, dur: 8.4, delay: 0.9 },
          { y: 4, rot: 2, dur: 8.1, delay: 1.6 },
        ];
        shapeFloatRefs.current.forEach((el, idx) => {
          if (!el) return;
          const cfg = floatConfigs[idx];
          gsap.to(el, {
            y: cfg.y,
            rotation: cfg.rot,
            duration: cfg.dur / 2,
            delay: cfg.delay,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        });
      }
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion, isMobile] }
  );

  const { photos, shapes } = SECTION_7_DATA;

  // ════════════════════════════════════════════════════════════════════════
  // VISTA MÓVIL (<= 900 px): sin pin, zigzag izquierda → centro → derecha
  // ════════════════════════════════════════════════════════════════════════
  if (isMobile) {
    const alignments = ['self-start', 'self-center', 'self-end'] as const;
    return (
      <section
        id={SECTION_7_DATA.id}
        ref={sectionRef}
        aria-label={SECTION_7_DATA.ariaDescription}
        className="relative w-full overflow-x-clip bg-cream-text px-6 py-20"
      >
        <div className="mx-auto flex max-w-[540px] flex-col gap-12">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              ref={(el) => {
                mobileRowRefs.current[idx] = el;
              }}
              className={`relative w-[72%] will-change-transform ${alignments[idx]}`}
            >
              {idx === 0 && (
                <img
                  src={shapes.redDrop.src}
                  alt=""
                  aria-hidden="true"
                  width={shapes.redDrop.width}
                  height={shapes.redDrop.height}
                  className="pointer-events-none absolute -left-5 -top-5 z-20 w-9 select-none"
                />
              )}

              {idx === 1 && (
                <img
                  src={shapes.yellowLeaf.src}
                  alt=""
                  aria-hidden="true"
                  width={shapes.yellowLeaf.width}
                  height={shapes.yellowLeaf.height}
                  style={{ transform: `rotate(${shapes.yellowLeaf.rotation}deg)` }}
                  className="pointer-events-none absolute -right-7 -top-7 z-20 w-16 select-none"
                />
              )}

              {idx === 2 && (
                <img
                  src={shapes.orangeBlob.src}
                  alt=""
                  aria-hidden="true"
                  width={shapes.orangeBlob.width}
                  height={shapes.orangeBlob.height}
                  style={{ transform: `rotate(${shapes.orangeBlob.rotation}deg)` }}
                  className="pointer-events-none absolute -bottom-7 -right-5 z-20 w-14 select-none"
                />
              )}

              <div
                className="relative z-10 w-full overflow-hidden"
                style={{ aspectRatio: photo.aspectRatio }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="eager"
                  decoding="async"
                  style={{ objectPosition: photo.objectPosition }}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  // VISTA ESCRITORIO (> 900 px) & PREFERS-REDUCED-MOTION
  // ════════════════════════════════════════════════════════════════════════
  return (
    <section
      id={SECTION_7_DATA.id}
      ref={sectionRef}
      aria-label={SECTION_7_DATA.ariaDescription}
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-cream-text"
    >
      <div
        className="relative"
        style={{
          aspectRatio: '1512 / 929',
          height: 'min(100svh, calc(100vw * 929 / 1512))',
          width: 'min(100vw, calc(100svh * 1512 / 929))',
        }}
      >
        {/* ── GOTA ROJA (48:259) ── */}
        <div
          ref={(el) => {
            shapeDriftRefs.current[0] = el;
          }}
          className="pointer-events-none absolute z-20 will-change-transform"
          style={{
            left: `${shapes.redDrop.leftPct}%`,
            top: `${shapes.redDrop.topPct}%`,
            width: `${shapes.redDrop.widthPct}%`,
            height: `${shapes.redDrop.heightPct}%`,
          }}
        >
          <div
            ref={(el) => {
              shapeMoveRefs.current[0] = el;
            }}
            className="h-full w-full will-change-transform"
          >
            <img
              ref={(el) => {
                shapeFloatRefs.current[0] = el;
              }}
              src={shapes.redDrop.src}
              alt=""
              aria-hidden="true"
              width={shapes.redDrop.width}
              height={shapes.redDrop.height}
              className="h-full w-full select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* ── 3 FOTOGRAFÍAS EN DIAGONAL (z-10) ── */}
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            ref={(el) => {
              photoDriftRefs.current[idx] = el;
            }}
            className="absolute z-10 will-change-transform"
            style={{
              left: `${photo.leftPct}%`,
              top: `${photo.topPct}%`,
              width: `${photo.widthPct}%`,
            }}
          >
            <div
              ref={(el) => {
                photoMoveRefs.current[idx] = el;
              }}
              className="w-full will-change-transform"
            >
              <div
                ref={(el) => {
                  photoClipRefs.current[idx] = el;
                }}
                className="w-full overflow-hidden will-change-[clip-path]"
                style={{ aspectRatio: photo.aspectRatio }}
              >
                <img
                  ref={(el) => {
                    photoImgRefs.current[idx] = el;
                  }}
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="eager"
                  decoding="async"
                  style={{ objectPosition: photo.objectPosition }}
                  className="h-full w-full object-cover will-change-transform"
                />
              </div>
            </div>
          </div>
        ))}

        {/* ── HOJA AMARILLA (48:266) — POR ENCIMA (z-30) de la esquina sup. der. de foto 2 ── */}
        <div
          ref={(el) => {
            shapeDriftRefs.current[1] = el;
          }}
          className="pointer-events-none absolute z-30 flex items-center justify-center will-change-transform"
          style={{
            left: `${shapes.yellowLeaf.leftPct}%`,
            top: `${shapes.yellowLeaf.topPct}%`,
            width: `${shapes.yellowLeaf.widthPct}%`,
            height: `${shapes.yellowLeaf.heightPct}%`,
          }}
        >
          <div
            ref={(el) => {
              shapeMoveRefs.current[1] = el;
            }}
            className="flex h-full w-full items-center justify-center will-change-transform"
            style={{
              transform: `rotate(${shapes.yellowLeaf.rotation}deg)`,
            }}
          >
            <img
              ref={(el) => {
                shapeFloatRefs.current[1] = el;
              }}
              src={shapes.yellowLeaf.src}
              alt=""
              aria-hidden="true"
              width={shapes.yellowLeaf.width}
              height={shapes.yellowLeaf.height}
              className="h-[80%] w-[87%] select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* ── MANCHA NARANJA (48:272) — rotada 83.59° ── */}
        <div
          ref={(el) => {
            shapeDriftRefs.current[2] = el;
          }}
          className="pointer-events-none absolute z-20 flex items-center justify-center will-change-transform"
          style={{
            left: `${shapes.orangeBlob.leftPct}%`,
            top: `${shapes.orangeBlob.topPct}%`,
            width: `${shapes.orangeBlob.widthPct}%`,
            height: `${shapes.orangeBlob.heightPct}%`,
          }}
        >
          <div
            ref={(el) => {
              shapeMoveRefs.current[2] = el;
            }}
            className="flex h-full w-full items-center justify-center will-change-transform"
            style={{
              transform: `rotate(${shapes.orangeBlob.rotation}deg)`,
            }}
          >
            <img
              ref={(el) => {
                shapeFloatRefs.current[2] = el;
              }}
              src={shapes.orangeBlob.src}
              alt=""
              aria-hidden="true"
              width={shapes.orangeBlob.width}
              height={shapes.orangeBlob.height}
              className="h-[92%] w-[88%] select-none object-contain will-change-transform"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
