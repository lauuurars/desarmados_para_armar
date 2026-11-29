import { useEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SITE_COPY } from '../../data/copy';
import { CursorImages } from './CursorImages';

const RADIUS = 160;
const MAX_STROKE_EM = 0.022;
const IN_MS = 350;
const OUT_MS = 600;

interface HeroProps {
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
}

export function Hero({ isFinePointer, prefersReducedMotion }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mottoRef = useRef<HTMLParagraphElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);

  // Animación de entrada y ola táctil
  useGSAP(
    () => {
      const underlinePath = underlinePathRef.current;
      const letters = letterRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );

      if (prefersReducedMotion) {
        gsap.set([subtitleRef.current, ...lineRefs.current, mottoRef.current], {
          opacity: 1,
          y: 0,
        });
        if (underlinePath) {
          gsap.set(underlinePath, { strokeDashoffset: 0 });
        }
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out', duration: 0.85 },
      });

      tl.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0 },
        0.1
      )
        .fromTo(
          lineRefs.current[0],
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0 },
          0.25
        )
        .fromTo(
          lineRefs.current[1],
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0 },
          0.42
        )
        .fromTo(
          mottoRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0 },
          0.62
        );

      if (underlinePath) {
        const length = underlinePath.getTotalLength();
        gsap.set(underlinePath, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        tl.to(
          underlinePath,
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: 'power2.out',
          },
          0.88
        );
      }

      // En táctil (sin puntero fino): ola de peso de izquierda a derecha una sola vez (~1,2 s)
      if (!isFinePointer && letters.length > 0) {
        tl.to(
          letters,
          {
            '--w': 1,
            duration: 0.45,
            ease: 'power2.out',
            stagger: {
              each: 0.75 / Math.max(letters.length, 1),
              from: 'start',
              yoyo: true,
              repeat: 1,
            },
          },
          1.05
        );
      }
    },
    { scope: sectionRef, dependencies: [isFinePointer, prefersReducedMotion] }
  );

  // Efecto de proximidad letra por letra (solo puntero fino)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !isFinePointer || prefersReducedMotion) return;

    const letters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null
    );
    if (letters.length === 0) return;

    const quickIns = letters.map((el) =>
      gsap.quickTo(el, '--w', {
        duration: IN_MS / 1000,
        ease: 'power2.out',
      })
    );
    const quickOuts = letters.map((el) =>
      gsap.quickTo(el, '--w', {
        duration: OUT_MS / 1000,
        ease: 'power2.out',
      })
    );
    const prevWeights = new Float32Array(letters.length);

    let pointerX = 0;
    let pointerY = 0;
    let rafId: number | null = null;

    const updateLetters = () => {
      rafId = null;
      for (let i = 0; i < letters.length; i++) {
        const rect = letters[i].getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = pointerX - cx;
        const dy = pointerY - cy;
        const dist = Math.hypot(dx, dy);

        let weight = 0;
        if (dist < RADIUS) {
          const normalized = 1 - dist / RADIUS;
          // Curva power2.out
          weight = 1 - Math.pow(1 - normalized, 2);
        }

        if (weight > prevWeights[i]) {
          quickIns[i](weight);
        } else {
          quickOuts[i](weight);
        }
        prevWeights[i] = weight;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateLetters);
      }
    };

    const handlePointerLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (let i = 0; i < letters.length; i++) {
        quickOuts[i](0);
        prevWeights[i] = 0;
      }
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      gsap.killTweensOf(letters);
      letters.forEach((el) => el.style.setProperty('--w', '0'));
    };
  }, [isFinePointer, prefersReducedMotion]);

  // Contador para indexar cada letra en el array de refs
  let letterCounter = 0;

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip bg-cream px-3 pb-20 pt-56 text-green sm:px-5 md:px-10 md:pb-24 md:pt-40"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1512px] flex-col items-center">
        <div className="hidden md:block">
          <CursorImages
            sectionRef={sectionRef}
            isFinePointer={isFinePointer}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
        {/* Subtítulo centrado arriba, rotado 0,51° */}
        <p
          ref={subtitleRef}
          className="relative z-20 mb-8 text-center font-body leading-[1.35] text-green md:mb-12"
          style={{
            fontSize: 'var(--text-subtitle)',
            transform: 'rotate(0.51deg)',
          }}
        >
          <span className="block">{SITE_COPY.hero.subtitlePrefix}</span>
          <em className="block font-normal italic">
            {SITE_COPY.hero.subtitleItalic}
          </em>
        </p>

        {/* Título principal en dos líneas (en móvil permite salto entre palabras sin desbordar) */}
        <h1
          aria-label={SITE_COPY.hero.titleFull}
          className="pointer-events-auto relative z-20 max-w-full select-none text-center font-display font-normal tracking-[-0.1em] text-green"
          style={
            {
              fontSize: 'var(--text-hero-title)',
              lineHeight: 'var(--leading-hero-title)',
              '--max-stroke-em': `${MAX_STROKE_EM}em`,
            } as CSSProperties
          }
        >
          {SITE_COPY.hero.titleLines.map((line, lineIndex) => {
            const words = line.split(' ');
            return (
              <span
                key={line}
                ref={(el) => {
                  lineRefs.current[lineIndex] = el;
                }}
                aria-hidden="true"
                className="block"
              >
                {words.map((word, wordIndex) => (
                  <span key={`${lineIndex}-${wordIndex}`}>
                    <span className="inline-block whitespace-nowrap">
                      {Array.from(word).map((char, charIndex) => {
                        const currentIdx = letterCounter++;
                        return (
                          <span
                            key={`${lineIndex}-${wordIndex}-${charIndex}`}
                            ref={(el) => {
                              letterRefs.current[currentIdx] = el;
                            }}
                            className="hero-letter"
                          >
                            {char}
                          </span>
                        );
                      })}
                    </span>
                    {wordIndex < words.length - 1 && (
                      <span className="inline-block w-[0.22em]"> </span>
                    )}
                  </span>
                ))}
              </span>
            );
          })}
        </h1>

        {/* Lema debajo, levemente a la derecha del centro (~33% + 40px) */}
        <div className="relative z-20 mt-10 flex w-full justify-center md:mt-14 md:justify-start">
          <p
            ref={mottoRef}
            className="max-w-full text-center font-body font-normal leading-snug text-green md:ml-[calc(33%+40px)] md:text-left"
            style={{ fontSize: 'var(--text-hero-motto)' }}
          >
            {SITE_COPY.hero.mottoPrefix}
            <span className="relative inline-block">
              <span>{SITE_COPY.hero.mottoHighlight}</span>
              <svg
                viewBox="0 0 74 7"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[4px] left-0 h-auto w-full overflow-visible"
              >
                <path
                  ref={underlinePathRef}
                  d="M1.01171 1.59848C1.06225 1.59848 1.11278 1.59848 10.6397 1.44687C20.1667 1.29526 39.1686 0.992041 48.73 1.01271C58.2914 1.03339 57.8366 1.38715 57.3496 1.67046C54.4854 3.33672 51.0417 4.86347 50.8342 5.22029C50.9804 5.37496 51.6374 5.47604 55.3871 5.19962C59.1367 4.9232 65.9592 4.26622 72.9884 3.58933"
                  stroke="#B63D2B"
                  strokeWidth="2.02342"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </p>
        </div>
      </div>

      {/* Recuadro estático arriba a la izquierda en móvil (<= 768 px) */}
      <div className="md:hidden">
        <CursorImages
          sectionRef={sectionRef}
          isFinePointer={false}
          prefersReducedMotion={true}
        />
      </div>
    </section>
  );
}
