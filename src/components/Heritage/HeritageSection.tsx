import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SECTION_4_DATA, type Section4Paragraph } from '../../data/section4';

gsap.registerPlugin(ScrollTrigger);

// Constantes configurables de la sección 4
const SECTION_STRETCH = 1;
const SCRUB = 0.8;
const REVEAL_START = 'top 88%';
const REVEAL_END = 'clamp(top 58%)';
const PARALLAX = 1;
const IDLE_FLOAT = true;
const MOBILE_BREAKPOINT = 900;

interface HeritageSectionProps {
  prefersReducedMotion: boolean;
}

interface WordToken {
  text: string;
  isItalic: boolean;
}

function tokenizeParagraph(p: Section4Paragraph): WordToken[] {
  const words = p.text.split(' ');
  return words.map((word) => ({
    text: word,
    isItalic: Boolean(
      p.italicWord &&
        word.replace(/[.,;:«»¿?¡!]/g, '').toLowerCase() ===
          p.italicWord.toLowerCase()
    ),
  }));
}

/**
 * Divide un párrafo en líneas visuales reales midiendo el offsetTop de cada palabra,
 * y envuelve cada línea en una máscara overflow-hidden para revelar con yPercent: 110 -> 0.
 * Recalcula en resize y conserva accesibilidad con aria-label + aria-hidden.
 */
function MaskedLinesParagraph({
  paragraph,
  className,
  style,
  prefersReducedMotion,
  isMobile,
}: {
  paragraph: Section4Paragraph;
  className?: string;
  style?: React.CSSProperties;
  prefersReducedMotion: boolean;
  isMobile: boolean;
}) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const lineInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tokens = useMemo(() => tokenizeParagraph(paragraph), [paragraph]);
  const [lines, setLines] = useState<WordToken[][] | null>(null);

  // Medición de líneas reales basada en el ancho actual del contenedor
  useEffect(() => {
    if (prefersReducedMotion || isMobile) {
      setLines(null);
      return;
    }

    const computeLines = () => {
      const measureEl = measureRef.current;
      if (!measureEl) return;
      const wordNodes = Array.from(
        measureEl.querySelectorAll<HTMLElement>('[data-word-idx]')
      );
      if (wordNodes.length === 0) return;

      const grouped: WordToken[][] = [];
      let currentTop: number | null = null;

      wordNodes.forEach((node, idx) => {
        const top = Math.round(node.offsetTop);
        if (currentTop === null || Math.abs(top - currentTop) > 4) {
          grouped.push([tokens[idx]]);
          currentTop = top;
        } else {
          grouped[grouped.length - 1].push(tokens[idx]);
        }
      });

      setLines(grouped);
    };

    const rafId = window.requestAnimationFrame(computeLines);

    let fontsCancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!fontsCancelled) {
          computeLines();
          ScrollTrigger.refresh();
        }
      });
    }

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        computeLines();
        ScrollTrigger.refresh();
      }, 140);
    };

    window.addEventListener('resize', onResize);
    return () => {
      fontsCancelled = true;
      window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [tokens, prefersReducedMotion, isMobile]);

  // Animación por líneas con ScrollTrigger + scrub
  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container || prefersReducedMotion) return;

      if (isMobile) {
        gsap.fromTo(
          container,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: container,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
        return;
      }

      if (!lines || lines.length === 0) return;
      const targets = lineInnerRefs.current
        .slice(0, lines.length)
        .filter((el): el is HTMLSpanElement => el !== null);
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: container,
            start: REVEAL_START,
            end: REVEAL_END,
            scrub: SCRUB,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [lines, prefersReducedMotion, isMobile] }
  );

  const renderTokens = (list: WordToken[]) =>
    list.map((token, idx) => (
      <span key={`${token.text}-${idx}`}>
        {token.isItalic ? (
          <em className="font-medium italic">{token.text}</em>
        ) : (
          token.text
        )}
        {idx < list.length - 1 ? ' ' : ''}
      </span>
    ));

  if (prefersReducedMotion || isMobile) {
    return (
      <p ref={containerRef} className={className} style={style}>
        {renderTokens(tokens)}
      </p>
    );
  }

  return (
    <p
      ref={containerRef}
      aria-label={paragraph.text}
      className={`relative ${className ?? ''}`}
      style={style}
    >
      {/* Capa invisible de medición para calcular saltos de línea exactos */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible block select-none"
      >
        {tokens.map((token, idx) => (
          <span key={idx} data-word-idx={idx}>
            {token.isItalic ? (
              <em className="font-medium italic">{token.text}</em>
            ) : (
              token.text
            )}
            {idx < tokens.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>

      {/* Líneas enmascaradas animadas */}
      {lines && (
        <span aria-hidden="true" className="absolute inset-0 block">
          {lines.map((lineTokens, lineIdx) => (
            <span key={lineIdx} className="block overflow-hidden">
              <span
                ref={(el) => {
                  lineInnerRefs.current[lineIdx] = el;
                }}
                className="block will-change-transform"
              >
                {renderTokens(lineTokens)}
              </span>
            </span>
          ))}
        </span>
      )}
    </p>
  );
}

export function HeritageSection({
  prefersReducedMotion,
}: HeritageSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= MOBILE_BREAKPOINT;
  });

  // Refs de elementos de escritorio
  const markerRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleWordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const oliveBlobRevealRef = useRef<HTMLDivElement>(null);
  const yellowSquareRevealRef = useRef<HTMLDivElement>(null);
  const redDropRevealRef = useRef<HTMLDivElement>(null);
  const darkPlantRevealRef = useRef<HTMLDivElement>(null);
  const yellowLeafRevealRef = useRef<HTMLDivElement>(null);
  const oliveFlowerRevealRef = useRef<HTMLDivElement>(null);

  const landscapeClipRef = useRef<HTMLDivElement>(null);
  const landscapeImgRef = useRef<HTMLImageElement>(null);
  const womanClipRef = useRef<HTMLDivElement>(null);
  const womanImgRef = useRef<HTMLImageElement>(null);
  const youthClipRef = useRef<HTMLDivElement>(null);
  const youthImgRef = useRef<HTMLImageElement>(null);
  const danceClipRef = useRef<HTMLDivElement>(null);
  const danceImgRef = useRef<HTMLImageElement>(null);

  // Refs de parallax (wrappers separados para evitar conflicto con reveal/float)
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Refs de flotación en reposo (img interior de cada forma)
  const floatRefs = useRef<(HTMLImageElement | null)[]>([]);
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

  // Refrescar ScrollTrigger al cargar imágenes
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const imgs = Array.from(section.querySelectorAll('img'));
    let loaded = 0;
    const onLoad = () => {
      loaded += 1;
      if (loaded >= imgs.length) {
        ScrollTrigger.refresh();
      }
    };
    imgs.forEach((img) => {
      if (img.complete) {
        loaded += 1;
      } else {
        img.addEventListener('load', onLoad, { once: true });
      }
    });
    if (loaded >= imgs.length) {
      ScrollTrigger.refresh();
    }
    return () => {
      imgs.forEach((img) => img.removeEventListener('load', onLoad));
    };
  }, [isMobile]);

  // Palabras del título «La Herencia que nos Une»
  const titleSegments = useMemo(
    () => [
      { word: 'La', trailing: ' ' },
      { word: 'Herencia', trailing: ' ' },
      { word: 'que', trailing: ' ' },
      { word: 'nos', trailing: ' ' },
      { word: 'Une', trailing: '' },
    ],
    []
  );

  // Animaciones principales con GSAP + ScrollTrigger
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      // ──────────────────────────────────────────────────────────────────
      // MÓVIL (<= 900 px): fade + subida de 24 px por elemento, sin parallax ni float
      // ──────────────────────────────────────────────────────────────────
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
                start: REVEAL_START,
                end: REVEAL_END,
                scrub: SCRUB,
              },
            }
          );
        });
        return;
      }

      // ──────────────────────────────────────────────────────────────────
      // ESCRITORIO (> 900 px): aparición progresiva por grupos con scrub
      // ──────────────────────────────────────────────────────────────────

      // 1. Marcador [02], título palabra por palabra y mancha oliva
      if (markerRef.current) {
        gsap.fromTo(
          markerRef.current,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: markerRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      const words = titleWordRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );
      if (titleRef.current && words.length > 0) {
        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: titleRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      if (oliveBlobRevealRef.current && titleRef.current) {
        gsap.fromTo(
          oliveBlobRevealRef.current,
          { scale: 0, rotation: -15, opacity: 0 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: titleRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      // 3. Columna derecha: cuadrado amarillo, foto paisaje, gota roja, foto mujer
      if (yellowSquareRevealRef.current) {
        gsap.fromTo(
          yellowSquareRevealRef.current,
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: yellowSquareRevealRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      if (landscapeClipRef.current && landscapeImgRef.current) {
        const tlLandscape = gsap.timeline({
          scrollTrigger: {
            trigger: landscapeClipRef.current,
            start: REVEAL_START,
            end: REVEAL_END,
            scrub: SCRUB,
          },
        });
        tlLandscape
          .fromTo(
            landscapeClipRef.current,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' },
            0
          )
          .fromTo(
            landscapeImgRef.current,
            { scale: 1.15 },
            { scale: 1, ease: 'power2.out' },
            0
          );
      }

      if (redDropRevealRef.current) {
        gsap.fromTo(
          redDropRevealRef.current,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: redDropRevealRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      if (womanClipRef.current && womanImgRef.current) {
        const tlWoman = gsap.timeline({
          scrollTrigger: {
            trigger: womanClipRef.current,
            start: REVEAL_START,
            end: REVEAL_END,
            scrub: SCRUB,
          },
        });
        tlWoman
          .fromTo(
            womanClipRef.current,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' },
            0
          )
          .fromTo(
            womanImgRef.current,
            { scale: 1.14 },
            { scale: 1, ease: 'power2.out' },
            0
          );
      }

      // 4. Planta verde oscuro brotando desde su base (con rotación final 19.49°)
      if (darkPlantRevealRef.current) {
        gsap.fromTo(
          darkPlantRevealRef.current,
          {
            scaleY: 0,
            opacity: 0,
            rotation: SECTION_4_DATA.shapes.darkPlant.rotation,
            transformOrigin: '50% 100%',
          },
          {
            scaleY: 1,
            opacity: 1,
            rotation: SECTION_4_DATA.shapes.darkPlant.rotation,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: darkPlantRevealRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      // 5. Fotos del centro: hoja amarilla emerge desde detrás + foto jóvenes wipe izq -> der
      if (
        youthClipRef.current &&
        youthImgRef.current &&
        yellowLeafRevealRef.current
      ) {
        const tlCenter = gsap.timeline({
          scrollTrigger: {
            trigger: youthClipRef.current,
            start: REVEAL_START,
            end: REVEAL_END,
            scrub: SCRUB,
          },
        });
        tlCenter
          .fromTo(
            youthClipRef.current,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' },
            0
          )
          .fromTo(
            youthImgRef.current,
            { scale: 1.12 },
            { scale: 1, ease: 'power2.out' },
            0
          )
          .fromTo(
            yellowLeafRevealRef.current,
            {
              xPercent: 48,
              opacity: 0,
              rotation: SECTION_4_DATA.shapes.yellowLeaf.rotation,
            },
            {
              xPercent: 0,
              opacity: 1,
              rotation: SECTION_4_DATA.shapes.yellowLeaf.rotation,
              ease: 'power3.out',
            },
            0.08
          );
      }

      // 6. Foto niñas bailando + flor oliva con pop suave (Párrafo 2 maneja su propio ScrollTrigger por líneas)
      if (danceClipRef.current && danceImgRef.current) {
        const tlDance = gsap.timeline({
          scrollTrigger: {
            trigger: danceClipRef.current,
            start: REVEAL_START,
            end: REVEAL_END,
            scrub: SCRUB,
          },
        });
        tlDance
          .fromTo(
            danceClipRef.current,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' },
            0
          )
          .fromTo(
            danceImgRef.current,
            { scale: 1.12 },
            { scale: 1, ease: 'power2.out' },
            0
          );
      }

      if (oliveFlowerRevealRef.current) {
        gsap.fromTo(
          oliveFlowerRevealRef.current,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: oliveFlowerRevealRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      // ──────────────────────────────────────────────────────────────────
      // Profundidad (parallax): fotos ±20-40 px, formas ±40-70 px, textos 0
      // ──────────────────────────────────────────────────────────────────
      if (PARALLAX > 0) {
        const offsets = [
          // 0..5: formas orgánicas (±40 a ±70 px)
          -48, // oliveBlob
          -62, // yellowSquare
          -52, // redDrop
          -58, // darkPlant
          -46, // yellowLeaf
          -54, // oliveFlower
          // 6..9: fotografías (±20 a ±40 px)
          -26, // landscape
          -34, // woman
          -24, // youthCamera
          -30, // childrenDance
        ];

        parallaxRefs.current.forEach((el, idx) => {
          if (!el) return;
          const delta = (offsets[idx] ?? -30) * PARALLAX;
          gsap.fromTo(
            el,
            { y: -delta },
            {
              y: delta,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      }

      // ──────────────────────────────────────────────────────────────────
      // Flotación sutil en reposo para las 6 formas orgánicas (7–10 s)
      // ──────────────────────────────────────────────────────────────────
      if (IDLE_FLOAT) {
        const floatConfigs = [
          { dur: 7.4, y: 5, rot: 2.5, delay: 0 },
          { dur: 8.6, y: -4.5, rot: -2.8, delay: 0.8 },
          { dur: 7.9, y: 4, rot: 2.2, delay: 1.5 },
          { dur: 9.2, y: -5, rot: 2.4, delay: 0.4 },
          { dur: 9.8, y: 4.5, rot: -2.6, delay: 1.1 },
          { dur: 8.2, y: -4.5, rot: 3, delay: 1.8 },
        ];

        floatRefs.current.forEach((el, idx) => {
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

  const { photos, shapes, paragraphs } = SECTION_4_DATA;

  // ════════════════════════════════════════════════════════════════════════
  // VISTA MÓVIL (<= 900 px): una sola columna limpia con formas decorativas
  // ════════════════════════════════════════════════════════════════════════
  if (isMobile) {
    let mobIdx = 0;
    return (
      <section
        id={SECTION_4_DATA.id}
        ref={sectionRef}
        className="relative w-full overflow-x-clip bg-cream px-6 pb-24 pt-28 text-green"
      >
        <div className="mx-auto flex max-w-[540px] flex-col items-center text-center">
          {/* Marcador + Título con mancha oliva detrás */}
          <div
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="relative flex flex-col items-center"
          >
            <img
              src={shapes.oliveBlob.src}
              alt=""
              aria-hidden="true"
              width={shapes.oliveBlob.width}
              height={shapes.oliveBlob.height}
              className="pointer-events-none absolute -left-5 top-4 z-0 w-14 select-none opacity-90"
            />
            <p className="relative z-10 font-display text-lg tracking-[-0.1em]">
              {SECTION_4_DATA.marker}
            </p>
            <h2
              aria-label={SECTION_4_DATA.titleAria}
              className="relative z-10 mt-1 font-display text-[clamp(40px,10.5vw,56px)] font-normal leading-[1.08] tracking-[-0.08em]"
            >
              {SECTION_4_DATA.titleAria}
            </h2>
          </div>

          {/* Párrafo 1 */}
          <MaskedLinesParagraph
            paragraph={paragraphs[0]}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={true}
            className="mt-7 font-body text-[clamp(17px,4.5vw,21px)] leading-[1.42]"
          />

          {/* Foto 1: Paisaje con cuadrado amarillo y gota roja */}
          <div
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="relative mt-12 w-[70%]"
          >
            <img
              src={shapes.yellowSquare.src}
              alt=""
              aria-hidden="true"
              width={shapes.yellowSquare.width}
              height={shapes.yellowSquare.height}
              className="pointer-events-none absolute -right-6 -top-6 w-8 select-none"
            />
            <div
              className="w-full overflow-hidden"
              style={{ aspectRatio: '142 / 95' }}
            >
              <img
                src={photos.landscape.src}
                alt={photos.landscape.alt}
                width={photos.landscape.width}
                height={photos.landscape.height}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <img
              src={shapes.redDrop.src}
              alt=""
              aria-hidden="true"
              width={shapes.redDrop.width}
              height={shapes.redDrop.height}
              className="pointer-events-none absolute -bottom-5 -left-5 w-7 select-none"
            />
          </div>

          {/* Foto 2: Mujer cantando con planta verde oscuro */}
          <div
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="relative mt-10 w-[58%]"
          >
            <div
              className="w-full overflow-hidden"
              style={{ aspectRatio: '115 / 166' }}
            >
              <img
                src={photos.woman.src}
                alt={photos.woman.alt}
                width={photos.woman.width}
                height={photos.woman.height}
                loading="eager"
                decoding="async"
                style={{ objectPosition: photos.woman.objectPosition }}
                className="h-full w-full object-cover"
              />
            </div>
            <img
              src={shapes.darkPlant.src}
              alt=""
              aria-hidden="true"
              width={shapes.darkPlant.width}
              height={shapes.darkPlant.height}
              style={{ transform: `rotate(${shapes.darkPlant.rotation}deg)` }}
              className="pointer-events-none absolute -bottom-5 -right-8 w-12 select-none"
            />
          </div>

          {/* Foto 3: Jóvenes con cámara + hoja amarilla asomando por detrás */}
          <div
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="relative mt-12 w-[78%]"
          >
            <img
              src={shapes.yellowLeaf.src}
              alt=""
              aria-hidden="true"
              width={shapes.yellowLeaf.width}
              height={shapes.yellowLeaf.height}
              style={{ transform: `rotate(${shapes.yellowLeaf.rotation}deg)` }}
              className="pointer-events-none absolute -left-9 top-5 z-0 w-20 select-none"
            />
            <div
              className="relative z-10 w-full overflow-hidden"
              style={{ aspectRatio: '414 / 246' }}
            >
              <img
                src={photos.youthCamera.src}
                alt={photos.youthCamera.alt}
                width={photos.youthCamera.width}
                height={photos.youthCamera.height}
                loading="eager"
                decoding="async"
                style={{ objectPosition: photos.youthCamera.objectPosition }}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Foto 4: Niñas bailando con flor oliva en la esquina inferior izquierda */}
          <div
            ref={(el) => {
              mobileRevealRefs.current[mobIdx++] = el;
            }}
            className="relative mt-10 w-[72%]"
          >
            <img
              src={shapes.oliveFlower.src}
              alt=""
              aria-hidden="true"
              width={shapes.oliveFlower.width}
              height={shapes.oliveFlower.height}
              className="pointer-events-none absolute -bottom-6 -left-6 z-0 w-12 select-none"
            />
            <div
              className="relative z-10 w-full overflow-hidden"
              style={{ aspectRatio: '247 / 181' }}
            >
              <img
                src={photos.childrenDance.src}
                alt={photos.childrenDance.alt}
                width={photos.childrenDance.width}
                height={photos.childrenDance.height}
                loading="eager"
                decoding="async"
                style={{ objectPosition: photos.childrenDance.objectPosition }}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Párrafo 2 */}
          <div className="relative mt-12 w-full">
            <MaskedLinesParagraph
              paragraph={paragraphs[1]}
              prefersReducedMotion={prefersReducedMotion}
              isMobile={true}
              className="font-body text-[clamp(17px,4.5vw,21px)] leading-[1.42]"
            />
          </div>
        </div>
      </section>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  // VISTA ESCRITORIO (> 900 px): collage exacto 1512 × (1495 * SECTION_STRETCH)
  // ════════════════════════════════════════════════════════════════════════
  return (
    <section
      id={SECTION_4_DATA.id}
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-cream text-green"
    >
      <div
        className="relative mx-auto w-full max-w-[1800px]"
        style={{ aspectRatio: `${1512} / ${1495 * SECTION_STRETCH}` }}
      >
        {/* ── FORMAS ORGÁNICAS (capa z-10, detrás de textos y fotos) ── */}

        {/* 1. Mancha oliva (39:75) — detrás de «La» */}
        <div
          ref={(el) => {
            parallaxRefs.current[0] = el;
          }}
          className="pointer-events-none absolute z-10 will-change-transform"
          style={{
            left: '16.07%',
            top: '19.20%',
            width: '6.42%',
            height: '5.95%',
          }}
        >
          <div
            ref={oliveBlobRevealRef}
            className="h-full w-full will-change-transform"
          >
            <img
              ref={(el) => {
                floatRefs.current[0] = el;
              }}
              src={shapes.oliveBlob.src}
              alt=""
              aria-hidden="true"
              width={shapes.oliveBlob.width}
              height={shapes.oliveBlob.height}
              className="h-full w-full select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* 2. Cuadrado redondeado amarillo (7:1593) */}
        <div
          ref={(el) => {
            parallaxRefs.current[1] = el;
          }}
          className="pointer-events-none absolute z-10 will-change-transform"
          style={{
            left: '80.29%',
            top: '7.56%',
            width: '3.04%',
            height: '3.48%',
          }}
        >
          <div
            ref={yellowSquareRevealRef}
            className="h-full w-full will-change-transform"
          >
            <img
              ref={(el) => {
                floatRefs.current[1] = el;
              }}
              src={shapes.yellowSquare.src}
              alt=""
              aria-hidden="true"
              width={shapes.yellowSquare.width}
              height={shapes.yellowSquare.height}
              className="h-full w-full select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* 3. Gota roja (41:123) */}
        <div
          ref={(el) => {
            parallaxRefs.current[2] = el;
          }}
          className="pointer-events-none absolute z-10 will-change-transform"
          style={{
            left: '86.38%',
            top: '27.09%',
            width: '2.91%',
            height: '2.54%',
          }}
        >
          <div
            ref={redDropRevealRef}
            className="h-full w-full will-change-transform"
          >
            <img
              ref={(el) => {
                floatRefs.current[2] = el;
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

        {/* 4. Planta verde oscuro (41:125) — rotada 19.49° */}
        <div
          ref={(el) => {
            parallaxRefs.current[3] = el;
          }}
          className="pointer-events-none absolute z-10 flex items-center justify-center will-change-transform"
          style={{
            left: '64.62%',
            top: '46.42%',
            width: '6.31%',
            height: '6.34%',
          }}
        >
          <div
            ref={darkPlantRevealRef}
            className="flex h-full w-full items-center justify-center will-change-transform"
            style={{
              transform: `rotate(${shapes.darkPlant.rotation}deg)`,
              transformOrigin: '50% 100%',
            }}
          >
            <img
              ref={(el) => {
                floatRefs.current[3] = el;
              }}
              src={shapes.darkPlant.src}
              alt=""
              aria-hidden="true"
              width={shapes.darkPlant.width}
              height={shapes.darkPlant.height}
              className="h-[77%] w-[75%] select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* 5. Hoja amarilla (41:128) — rotada 31.85°, detrás de foto jóvenes */}
        <div
          ref={(el) => {
            parallaxRefs.current[4] = el;
          }}
          className="pointer-events-none absolute z-10 flex items-center justify-center will-change-transform"
          style={{
            left: '26.74%',
            top: '52.18%',
            width: '11.45%',
            height: '11.68%',
          }}
        >
          <div
            ref={yellowLeafRevealRef}
            className="flex h-full w-full items-center justify-center will-change-transform"
            style={{
              transform: `rotate(${shapes.yellowLeaf.rotation}deg)`,
            }}
          >
            <img
              ref={(el) => {
                floatRefs.current[4] = el;
              }}
              src={shapes.yellowLeaf.src}
              alt=""
              aria-hidden="true"
              width={shapes.yellowLeaf.width}
              height={shapes.yellowLeaf.height}
              className="h-[78%] w-[75%] select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* 6. Flor oliva (41:133) */}
        <div
          ref={(el) => {
            parallaxRefs.current[5] = el;
          }}
          className="pointer-events-none absolute z-10 will-change-transform"
          style={{
            left: '11.97%',
            top: '75.92%',
            width: '4.90%',
            height: '4.95%',
          }}
        >
          <div
            ref={oliveFlowerRevealRef}
            className="h-full w-full will-change-transform"
          >
            <img
              ref={(el) => {
                floatRefs.current[5] = el;
              }}
              src={shapes.oliveFlower.src}
              alt=""
              aria-hidden="true"
              width={shapes.oliveFlower.width}
              height={shapes.oliveFlower.height}
              className="h-full w-full select-none object-contain will-change-transform"
            />
          </div>
        </div>

        {/* ── FOTOGRAFÍAS (capa z-20, sobre las formas) ── */}

        {/* Paisaje con casas (41:127) */}
        <div
          ref={(el) => {
            parallaxRefs.current[6] = el;
          }}
          className="absolute z-20 will-change-transform"
          style={{
            left: '80.82%',
            top: '15.92%',
            width: '9.39%',
          }}
        >
          <div
            ref={landscapeClipRef}
            className="w-full overflow-hidden will-change-[clip-path]"
            style={{ aspectRatio: '142 / 95' }}
          >
            <img
              ref={landscapeImgRef}
              src={photos.landscape.src}
              alt={photos.landscape.alt}
              width={photos.landscape.width}
              height={photos.landscape.height}
              loading="eager"
              decoding="async"
              style={{ objectPosition: photos.landscape.objectPosition }}
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </div>

        {/* Mujer cantando en tarima (41:121) */}
        <div
          ref={(el) => {
            parallaxRefs.current[7] = el;
          }}
          className="absolute z-20 will-change-transform"
          style={{
            left: '74.67%',
            top: '33.44%',
            width: '7.61%',
          }}
        >
          <div
            ref={womanClipRef}
            className="w-full overflow-hidden will-change-[clip-path]"
            style={{ aspectRatio: '115 / 166' }}
          >
            <img
              ref={womanImgRef}
              src={photos.woman.src}
              alt={photos.woman.alt}
              width={photos.woman.width}
              height={photos.woman.height}
              loading="eager"
              decoding="async"
              style={{ objectPosition: photos.woman.objectPosition }}
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </div>

        {/* Jóvenes con cámara de video (41:126) — sobre la hoja amarilla */}
        <div
          ref={(el) => {
            parallaxRefs.current[8] = el;
          }}
          className="absolute z-20 will-change-transform"
          style={{
            left: '34.00%',
            top: '50.17%',
            width: '27.38%',
          }}
        >
          <div
            ref={youthClipRef}
            className="w-full overflow-hidden will-change-[clip-path]"
            style={{ aspectRatio: '414 / 246' }}
          >
            <img
              ref={youthImgRef}
              src={photos.youthCamera.src}
              alt={photos.youthCamera.alt}
              width={photos.youthCamera.width}
              height={photos.youthCamera.height}
              loading="eager"
              decoding="async"
              style={{ objectPosition: photos.youthCamera.objectPosition }}
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </div>

        {/* Niñas bailando sobre tarima (44:153) — sobre la flor oliva */}
        <div
          ref={(el) => {
            parallaxRefs.current[9] = el;
          }}
          className="absolute z-20 will-change-transform"
          style={{
            left: '15.28%',
            top: '66.15%',
            width: '16.34%',
          }}
        >
          <div
            ref={danceClipRef}
            className="w-full overflow-hidden will-change-[clip-path]"
            style={{ aspectRatio: '247 / 181' }}
          >
            <img
              ref={danceImgRef}
              src={photos.childrenDance.src}
              alt={photos.childrenDance.alt}
              width={photos.childrenDance.width}
              height={photos.childrenDance.height}
              loading="eager"
              decoding="async"
              style={{ objectPosition: photos.childrenDance.objectPosition }}
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </div>

        {/* ── TEXTOS (capa z-30, sin parallax) ── */}

        {/* Marcador [02] (39:110) */}
        <p
          ref={markerRef}
          className="absolute z-30 -translate-x-1/2 text-center font-display tracking-[-0.1em] text-green"
          style={{
            left: '42.79%',
            top: '18.39%',
            fontSize: 'clamp(14px, 1.32vw, 20px)',
          }}
        >
          {SECTION_4_DATA.marker}
        </p>

        {/* Título (41:112) — espacio doble preservado, una línea, sobre la mancha oliva */}
        <h2
          ref={titleRef}
          aria-label={SECTION_4_DATA.titleAria}
          className="absolute z-30 -translate-x-1/2 whitespace-pre text-center font-display font-normal tracking-[-0.1em] text-green"
          style={{
            left: '42.79%',
            top: '20.40%',
            fontSize: 'clamp(40px, 5.29vw, 80px)',
            lineHeight: '1.25',
          }}
        >
          {prefersReducedMotion
            ? SECTION_4_DATA.title
            : titleSegments.map((seg, idx) => (
                <span key={seg.word} aria-hidden="true">
                  <span className="inline-block overflow-hidden align-top">
                    <span
                      ref={(el) => {
                        titleWordRefs.current[idx] = el;
                      }}
                      className="inline-block will-change-transform"
                    >
                      {seg.word}
                    </span>
                  </span>
                  {seg.trailing}
                </span>
              ))}
        </h2>

        {/* Párrafo 1 (41:114) */}
        <div
          className="absolute z-30 -translate-x-1/2"
          style={{
            left: '42.79%',
            top: '29.57%',
            width: '37.04%',
          }}
        >
          <MaskedLinesParagraph
            paragraph={paragraphs[0]}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={false}
            className="text-center font-body font-normal leading-[1.32] text-green"
            style={{ fontSize: 'clamp(17px, 1.65vw, 25px)' }}
          />
        </div>

        {/* Párrafo 2 (41:135) */}
        <div
          className="absolute z-30 -translate-x-1/2"
          style={{
            left: '70.04%',
            top: '76.99%',
            width: '37.04%',
          }}
        >
          <MaskedLinesParagraph
            paragraph={paragraphs[1]}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={false}
            className="text-center font-body font-normal leading-[1.32] text-green"
            style={{ fontSize: 'clamp(17px, 1.65vw, 25px)' }}
          />
        </div>
      </div>
    </section>
  );
}
