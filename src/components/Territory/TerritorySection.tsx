import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SECTION_5_DATA, type TerritoryParagraph } from '../../data/section5';

gsap.registerPlugin(ScrollTrigger);

// Constantes configurables de la sección 5
const PIN_FACTOR = 1.05;
const SCRUB = 0.8;
const MOBILE_BREAKPOINT = 900;

interface TerritorySectionProps {
  prefersReducedMotion: boolean;
}

interface WordToken {
  text: string;
  isItalic: boolean;
}

function tokenizeParagraph(p: TerritoryParagraph): WordToken[] {
  return p.text.split(' ').map((word) => ({
    text: word,
    isItalic: Boolean(
      p.italicWord &&
        word.replace(/[.,;:«»¿?¡!]/g, '').toLowerCase() ===
          p.italicWord.toLowerCase()
    ),
  }));
}

function renderTokens(list: WordToken[]) {
  return list.map((token, idx) => (
    <span key={`${token.text}-${idx}`}>
      {token.isItalic ? (
        <em className="font-normal italic">{token.text}</em>
      ) : (
        token.text
      )}
      {idx < list.length - 1 ? ' ' : ''}
    </span>
  ));
}

export function TerritorySection({
  prefersReducedMotion,
}: TerritorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const greenBgRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= MOBILE_BREAKPOINT;
  });

  // Refs de textos (escritorio)
  const markerRef = useRef<HTMLParagraphElement>(null);
  const titleWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const orangeDropRef = useRef<HTMLImageElement>(null);
  const p1Ref = useRef<HTMLParagraphElement>(null);
  const p2Ref = useRef<HTMLParagraphElement>(null);

  // Refs de carrusel (escritorio)
  const stripRef = useRef<HTMLDivElement>(null);
  const photoSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const yellowLeafRef = useRef<HTMLImageElement>(null);
  const oliveCurveRef = useRef<HTMLImageElement>(null);

  // Refs móviles
  const mobileRevealRefs = useRef<(HTMLElement | null)[]>([]);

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

  const titleWords = useMemo(() => SECTION_5_DATA.title.split(' '), []);
  const p1Tokens = useMemo(
    () => tokenizeParagraph(SECTION_5_DATA.paragraphs[0]),
    []
  );
  const p2Tokens = useMemo(
    () => tokenizeParagraph(SECTION_5_DATA.paragraphs[1]),
    []
  );

  // Animaciones principales: entrada suave del verde + textos fijos + carrusel vertical
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      // 0. Entrada sutil del fondo verde mientras la sección entra al viewport
      if (greenBgRef.current) {
        gsap.fromTo(
          greenBgRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 95%',
              end: 'top 30%',
              scrub: true,
            },
          }
        );
      }

      // MÓVIL (<= 900 px): sin pin ni carrusel, fade + subida de 24 px
      if (isMobile) {
        const items = mobileRevealRefs.current.filter(
          (el): el is HTMLElement => el !== null
        );
        items.forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                end: 'clamp(top 58%)',
                scrub: SCRUB,
              },
            }
          );
        });
        return;
      }

      // ESCRITORIO (> 900 px):
      const strip = stripRef.current;
      if (!strip) return;

      const words = titleWordRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );

      // 1. Entrada de textos mientras la sección sube al viewport (así nunca hay pantalla verde vacía)
      const textTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          end: 'top 5%',
          scrub: SCRUB,
        },
      });

      textTl
        .fromTo(
          markerRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
          0
        )
        .fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.06,
            duration: 0.55,
            ease: 'power2.out',
          },
          0.1
        )
        .fromTo(
          orangeDropRef.current,
          { scale: 0, rotation: -15, opacity: 0 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
          },
          0.15
        )
        .fromTo(
          p1Ref.current,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          0.45
        )
        .fromTo(
          p2Ref.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
          0.65
        );

      // 2. Carrusel vertical ligado al pin de la propia sección (100svh)
      const getStartY = () => window.innerHeight * 0.82;
      const getTravel = () => {
        const vh = window.innerHeight;
        const stripH = strip.scrollHeight;
        // La última foto termina completamente visible con ~8vh de margen inferior
        const endY = vh * 0.92 - stripH;
        return Math.max(getStartY() - endY, vh * 0.9);
      };

      gsap.set(strip, { y: getStartY });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.round(getTravel() * PIN_FACTOR)}`,
          pin: true,
          scrub: SCRUB,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      const carouselDur = 9.2;

      tl.fromTo(
        strip,
        { y: getStartY },
        {
          y: () => getStartY() - getTravel(),
          duration: carouselDur,
          ease: 'none',
        },
        0
      );

      // Velocidades individuales (×0.94–1.06), parallax interno y entrada suave por foto
      SECTION_5_DATA.photos.forEach((photo, idx) => {
        const slot = photoSlotRefs.current[idx];
        const card = photoCardRefs.current[idx];
        const img = photoImgRefs.current[idx];

        if (slot) {
          const speedOffset = (1 - photo.speedFactor) * 0.14;
          tl.fromTo(
            slot,
            { y: () => -getTravel() * speedOffset },
            {
              y: 0,
              duration: carouselDur,
              ease: 'none',
            },
            0
          );
        }

        if (img) {
          tl.fromTo(
            img,
            { scale: 1.12, yPercent: -4 },
            {
              scale: 1.12,
              yPercent: 4,
              duration: carouselDur,
              ease: 'none',
            },
            0
          );
        }

        if (card) {
          const enterAt = idx * 1.85;
          tl.fromTo(
            card,
            { scale: 0.96, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 1.1,
              ease: 'power2.out',
            },
            enterAt
          );
        }
      });

      // Formas acompañantes se mueven un poco más rápido (×1.12)
      if (yellowLeafRef.current) {
        tl.fromTo(
          yellowLeafRef.current,
          { y: 0 },
          {
            y: () => -getTravel() * 0.12 * 0.4,
            duration: carouselDur,
            ease: 'none',
          },
          0
        );
      }

      if (oliveCurveRef.current) {
        tl.fromTo(
          oliveCurveRef.current,
          { y: 0, rotation: SECTION_5_DATA.shapes.oliveCurve.rotation },
          {
            y: () => -getTravel() * 0.12 * 0.4,
            rotation: SECTION_5_DATA.shapes.oliveCurve.rotation,
            duration: carouselDur,
            ease: 'none',
          },
          0
        );
      }

      // 3. Hold final (~8 % del timeline sin movimiento antes de liberar el pin)
      tl.to({}, { duration: 0.8 }, 9.2);
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion, isMobile] }
  );

  const { photos, shapes, paragraphs } = SECTION_5_DATA;

  // ════════════════════════════════════════════════════════════════════════
  // MODO PREFERS-REDUCED-MOTION: fondo verde fijo, sin pin ni scrub
  // ════════════════════════════════════════════════════════════════════════
  if (prefersReducedMotion) {
    return (
      <section
        id={SECTION_5_DATA.id}
        ref={sectionRef}
        className="relative w-full overflow-x-clip bg-green py-20 text-cream-text"
      >
        <div className="relative z-10 mx-auto grid max-w-[1512px] items-start gap-12 px-6 md:grid-cols-[44%_1fr] md:px-0">
          <div className="relative flex flex-col gap-[3.64vw]">
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="relative"
                style={{
                  marginLeft: `${photo.leftPct * 2.1}%`,
                  width: `${photo.widthPct * 2.25}%`,
                }}
              >
                {idx === 0 && (
                  <img
                    src={shapes.yellowLeaf.src}
                    alt=""
                    aria-hidden="true"
                    width={shapes.yellowLeaf.width}
                    height={shapes.yellowLeaf.height}
                    className="pointer-events-none absolute -left-[74%] top-[1.39vw] w-[58%] select-none"
                  />
                )}
                {idx === 1 && (
                  <img
                    src={shapes.oliveCurve.src}
                    alt=""
                    aria-hidden="true"
                    width={shapes.oliveCurve.width}
                    height={shapes.oliveCurve.height}
                    style={{
                      transform: `rotate(${shapes.oliveCurve.rotation}deg)`,
                    }}
                    className="pointer-events-none absolute -right-[38%] top-[5.69vw] z-0 w-[56%] select-none"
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
                    className="h-full w-full object-cover"
                    style={{ objectPosition: photo.objectPosition }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center pt-10 text-center md:pr-12">
            <p className="font-display text-[clamp(16px,1.32vw,20px)] tracking-[-0.1em]">
              {SECTION_5_DATA.marker}
            </p>
            <div className="relative mt-[1.1vw] w-full max-w-[556px]">
              <img
                src={shapes.orangeDrop.src}
                alt=""
                aria-hidden="true"
                width={shapes.orangeDrop.width}
                height={shapes.orangeDrop.height}
                className="pointer-events-none absolute right-[2%] top-[1.52vw] z-0 w-[17%] select-none"
              />
              <h2
                className="relative z-10 font-display font-normal tracking-[-0.1em]"
                style={{
                  fontSize: 'clamp(40px, 5.29vw, 80px)',
                  lineHeight: '1.22',
                }}
              >
                {SECTION_5_DATA.title}
              </h2>
            </div>
            <p
              className="mt-[2.4vw] max-w-[463px] font-body leading-[1.32]"
              style={{ fontSize: 'clamp(17px, 1.65vw, 25px)' }}
            >
              {renderTokens(p1Tokens)}
            </p>
            <p
              className="mt-[2.4vw] max-w-[610px] font-body leading-[1.32]"
              style={{ fontSize: 'clamp(17px, 1.65vw, 25px)' }}
            >
              {renderTokens(p2Tokens)}
            </p>
          </div>
        </div>
      </section>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  // VISTA MÓVIL (<= 900 px): sin pin ni carrusel, una sola columna
  // ════════════════════════════════════════════════════════════════════════
  if (isMobile) {
    let mobIdx = 0;
    return (
      <section
        id={SECTION_5_DATA.id}
        ref={sectionRef}
        className="relative w-full overflow-x-clip bg-cream px-6 pb-24 pt-28 text-cream-text"
      >
        <div
          ref={greenBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-green will-change-[opacity]"
        />

        <div className="relative z-10 mx-auto flex max-w-[540px] flex-col items-center text-center">
          <div
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="relative flex flex-col items-center"
          >
            <p className="font-display text-lg tracking-[-0.1em]">
              {SECTION_5_DATA.marker}
            </p>
            <div className="relative mt-2">
              <img
                src={shapes.orangeDrop.src}
                alt=""
                aria-hidden="true"
                width={shapes.orangeDrop.width}
                height={shapes.orangeDrop.height}
                className="pointer-events-none absolute -right-2 top-2 z-0 w-14 select-none"
              />
              <h2 className="relative z-10 font-display text-[clamp(40px,10.5vw,56px)] font-normal leading-[1.12] tracking-[-0.08em]">
                {SECTION_5_DATA.title}
              </h2>
            </div>
          </div>

          <p
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="mt-7 font-body text-[clamp(17px,4.5vw,21px)] leading-[1.4]"
          >
            {renderTokens(p1Tokens)}
          </p>

          <p
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="mt-6 font-body text-[clamp(17px,4.5vw,21px)] leading-[1.4]"
          >
            {renderTokens(p2Tokens)}
          </p>

          <div className="mt-12 flex w-full flex-col items-center gap-10">
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                ref={(el) => {
                  mobileRevealRefs.current[mobIdx++] = el;
                }}
                className="relative w-[70%]"
              >
                {idx === 0 && (
                  <img
                    src={shapes.yellowLeaf.src}
                    alt=""
                    aria-hidden="true"
                    width={shapes.yellowLeaf.width}
                    height={shapes.yellowLeaf.height}
                    className="pointer-events-none absolute -left-10 top-3 z-0 w-14 select-none"
                  />
                )}
                {idx === 1 && (
                  <img
                    src={shapes.oliveCurve.src}
                    alt=""
                    aria-hidden="true"
                    width={shapes.oliveCurve.width}
                    height={shapes.oliveCurve.height}
                    style={{
                      transform: `rotate(${shapes.oliveCurve.rotation}deg)`,
                    }}
                    className="pointer-events-none absolute -bottom-6 -right-10 z-0 w-20 select-none"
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
        </div>
      </section>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  // VISTA ESCRITORIO (> 900 px): sección 100svh pinned directamente
  // ════════════════════════════════════════════════════════════════════════
  return (
    <section
      id={SECTION_5_DATA.id}
      ref={sectionRef}
      className="relative isolate h-[100svh] w-full overflow-hidden bg-cream text-cream-text"
    >
      {/* Capa de transición sutil al fondo verde #315132 */}
      <div
        ref={greenBgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-green will-change-[opacity]"
      />

      {/* ── TIRA DE IMÁGENES A LA IZQUIERDA (carrusel vertical) ── */}
      <div
        ref={stripRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-10 will-change-transform"
      >
        <div className="relative flex w-full flex-col gap-[3.64vw]">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              ref={(el) => {
                photoSlotRefs.current[idx] = el;
              }}
              className="relative w-full will-change-transform"
            >
              {idx === 0 && (
                <img
                  ref={yellowLeafRef}
                  src={shapes.yellowLeaf.src}
                  alt=""
                  aria-hidden="true"
                  width={shapes.yellowLeaf.width}
                  height={shapes.yellowLeaf.height}
                  className="pointer-events-none absolute z-0 select-none will-change-transform"
                  style={{
                    left: `${shapes.yellowLeaf.leftPct}%`,
                    top: `${shapes.yellowLeaf.offsetTopVw}vw`,
                    width: `${shapes.yellowLeaf.widthPct}%`,
                  }}
                />
              )}

              {idx === 1 && (
                <img
                  ref={oliveCurveRef}
                  src={shapes.oliveCurve.src}
                  alt=""
                  aria-hidden="true"
                  width={shapes.oliveCurve.width}
                  height={shapes.oliveCurve.height}
                  className="pointer-events-none absolute z-0 select-none will-change-transform"
                  style={{
                    left: `${shapes.oliveCurve.leftPct}%`,
                    top: `${shapes.oliveCurve.offsetTopVw}vw`,
                    width: `${shapes.oliveCurve.widthPct}%`,
                    transform: `rotate(${shapes.oliveCurve.rotation}deg)`,
                  }}
                />
              )}

              <div
                ref={(el) => {
                  photoCardRefs.current[idx] = el;
                }}
                className="relative z-10 overflow-hidden will-change-transform"
                style={{
                  marginLeft: `${photo.leftPct}%`,
                  width: `${photo.widthPct}%`,
                  aspectRatio: photo.aspectRatio,
                }}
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
          ))}
        </div>
      </div>

      {/* ── GRUPO DE TEXTO FIJO A LA DERECHA (centro x ≈ 65,5 %) ── */}
      <div
        className="absolute top-[52%] z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
        style={{ left: '65.5%', width: '44vw' }}
      >
        <p
          ref={markerRef}
          className="font-display tracking-[-0.1em] text-cream-text"
          style={{ fontSize: 'clamp(15px, 1.32vw, 20px)' }}
        >
          {SECTION_5_DATA.marker}
        </p>

        <div
          className="relative mt-[0.8vw] flex justify-center"
          style={{ width: '36.8vw', maxWidth: '556px' }}
        >
          <img
            ref={orangeDropRef}
            src={shapes.orangeDrop.src}
            alt=""
            aria-hidden="true"
            width={shapes.orangeDrop.width}
            height={shapes.orangeDrop.height}
            className="pointer-events-none absolute z-0 select-none will-change-transform"
            style={{
              left: '85.2%',
              top: '1.52vw',
              width: '6.3vw',
              maxWidth: '95px',
            }}
          />

          <h2
            aria-label={SECTION_5_DATA.title}
            className="relative z-10 w-full text-center font-display font-normal tracking-[-0.1em] text-cream-text"
            style={{
              fontSize: 'clamp(40px, 5.29vw, 80px)',
              lineHeight: '1.22',
            }}
          >
            {titleWords.map((word, idx) => (
              <span key={`${word}-${idx}`} aria-hidden="true">
                <span className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] align-top">
                  <span
                    ref={(el) => {
                      titleWordRefs.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {word}
                  </span>
                </span>
                {idx < titleWords.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h2>
        </div>

        <p
          ref={p1Ref}
          className="mt-[2.4vw] text-center font-body font-normal leading-[1.32] text-cream-text"
          style={{
            width: `${paragraphs[0].widthPct}vw`,
            maxWidth: '463px',
            fontSize: 'clamp(17px, 1.65vw, 25px)',
          }}
        >
          {renderTokens(p1Tokens)}
        </p>

        <p
          ref={p2Ref}
          className="mt-[2.4vw] text-center font-body font-normal leading-[1.32] text-cream-text"
          style={{
            width: `${paragraphs[1].widthPct}vw`,
            maxWidth: '610px',
            fontSize: 'clamp(17px, 1.65vw, 25px)',
          }}
        >
          {renderTokens(p2Tokens)}
        </p>
      </div>
    </section>
  );
}
