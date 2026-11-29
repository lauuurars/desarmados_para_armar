import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SECTION_8_DATA } from '../../data/section8';

gsap.registerPlugin(ScrollTrigger);

const CONTENT_PARALLAX = 60;
const MOBILE_BREAKPOINT = 900;
const REVEAL_START = 'top 82%';

interface SupportFooterProps {
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
  isInert?: boolean;
}

interface MeasuredLinesProps {
  as: 'p' | 'h3';
  text: string;
  className?: string;
  triggerRef: React.RefObject<HTMLElement>;
  delay?: number;
  stagger?: number;
  duration?: number;
  disabled: boolean;
}

function MeasuredMaskedLines({
  as: Tag,
  text,
  className,
  triggerRef,
  delay = 0,
  stagger = 0.08,
  duration = 0.95,
  disabled,
}: MeasuredLinesProps) {
  const hostRef = useRef<HTMLParagraphElement & HTMLHeadingElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const lineInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hasRevealedRef = useRef(false);
  const words = useMemo(() => text.split(' '), [text]);
  const [lines, setLines] = useState<string[][] | null>(null);

  useEffect(() => {
    if (disabled) {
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

      const grouped: string[][] = [];
      let currentTop: number | null = null;

      wordNodes.forEach((node, idx) => {
        const top = Math.round(node.offsetTop);
        if (currentTop === null || Math.abs(top - currentTop) > 4) {
          grouped.push([words[idx]]);
          currentTop = top;
        } else {
          grouped[grouped.length - 1].push(words[idx]);
        }
      });

      lineInnerRefs.current = [];
      setLines(grouped);
    };

    const rafId = window.requestAnimationFrame(computeLines);

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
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
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [words, disabled]);

  useGSAP(
    () => {
      if (disabled || !lines || lines.length === 0) return;
      const lineNodes = lineInnerRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );
      if (lineNodes.length === 0) return;

      // Si ya se reveló una vez (p. ej. tras un resize), mantener visible sin ocultar
      if (hasRevealedRef.current) {
        gsap.set(lineNodes, { yPercent: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        lineNodes,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease: 'power3.out',
          onStart: () => {
            hasRevealedRef.current = true;
          },
          scrollTrigger: {
            trigger: triggerRef.current ?? hostRef.current,
            start: REVEAL_START,
            once: true,
          },
        }
      );
    },
    { scope: hostRef, dependencies: [lines, disabled] }
  );

  if (disabled) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={hostRef} className={`relative ${className ?? ''}`} aria-label={text}>
      {/* Capa invisible para medir saltos de línea reales en el ancho actual */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible block select-none"
      >
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} data-word-idx={idx}>
            {word}
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>

      {/* Líneas reales con máscara overflow-hidden */}
      {lines && (
        <span aria-hidden="true" className="absolute inset-0 block">
          {lines.map((lineWords, lineIdx) => (
            <span
              key={lineIdx}
              className="block -mx-[0.06em] overflow-hidden px-[0.06em]"
            >
              <span
                ref={(el) => {
                  lineInnerRefs.current[lineIdx] = el;
                }}
                className="block will-change-transform"
              >
                {lineWords.join(' ')}
              </span>
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}

export function SupportFooter({
  isFinePointer,
  prefersReducedMotion,
  isInert = false,
}: SupportFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const contentParallaxRef = useRef<HTMLDivElement>(null);

  const supportHeaderRef = useRef<HTMLDivElement>(null);
  const titleWordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const cardsGridRef = useRef<HTMLDivElement>(null);
  const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);

  const dividerRef = useRef<HTMLDivElement>(null);

  const limitsColRef = useRef<HTMLDivElement>(null);
  const limitsBodyRef = useRef<HTMLParagraphElement>(null);

  const sourcesColRef = useRef<HTMLDivElement>(null);
  const sourcesTitleInnerRef = useRef<HTMLSpanElement>(null);
  const sourceItemRefs = useRef<(HTMLLIElement | null)[]>([]);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const titleWords = useMemo(
    () => SECTION_8_DATA.support.title.split(' '),
    []
  );

  const disableMaskedLines = prefersReducedMotion || isMobile;
  const allowHover = isFinePointer && !prefersReducedMotion;

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer || prefersReducedMotion) return;

      // 1. Parallax sutil de entrada del contenido (solo escritorio)
      if (!isMobile && contentParallaxRef.current) {
        gsap.fromTo(
          contentParallaxRef.current,
          { y: -CONTENT_PARALLAX },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top bottom',
              end: 'clamp(top 20%)',
              scrub: 0.8,
            },
          }
        );
      }

      // En móvil: reveals simplificados (fade + y: 20px), once: true
      if (isMobile) {
        const mobileBlocks: (HTMLElement | null)[] = [
          supportHeaderRef.current,
          dividerRef.current,
          limitsColRef.current,
          sourcesColRef.current,
        ];

        mobileBlocks.forEach((el) => {
          if (!el) return;
          gsap.fromTo(
            el,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });

        const cards = cardWrapperRefs.current.filter(
          (el): el is HTMLDivElement => el !== null
        );
        if (cards.length > 0 && cardsGridRef.current) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: cardsGridRef.current,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }

        return;
      }

      // --- ESCRITORIO (> 900 px) ---

      // 2. Bloque 1 · Título palabra por palabra (el párrafo se anima en MeasuredMaskedLines 0.15s después)
      if (supportHeaderRef.current) {
        const words = titleWordRefs.current.filter(
          (el): el is HTMLSpanElement => el !== null
        );

        if (words.length > 0) {
          gsap.fromTo(
            words,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.95,
              stagger: 0.06,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: supportHeaderRef.current,
                start: REVEAL_START,
                once: true,
              },
            }
          );
        }
      }

      // 3. Tarjetas en cascada izquierda → derecha + contenido interno 0.25s después
      if (cardsGridRef.current) {
        const cards = cardWrapperRefs.current.filter(
          (el): el is HTMLDivElement => el !== null
        );

        if (cards.length > 0) {
          const cardsTl = gsap.timeline({
            scrollTrigger: {
              trigger: cardsGridRef.current,
              start: REVEAL_START,
              once: true,
            },
          });

          cards.forEach((cardEl, idx) => {
            const cardStart = idx * 0.12;
            const innerParts = Array.from(
              cardEl.querySelectorAll<HTMLElement>('[data-card-inner]')
            );

            cardsTl.fromTo(
              cardEl,
              { y: 40, opacity: 0, scale: 0.98 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 1.0,
                ease: 'power3.out',
              },
              cardStart
            );

            if (innerParts.length > 0) {
              cardsTl.fromTo(
                innerParts,
                { opacity: 0, y: 10 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.9,
                  stagger: 0.06,
                  ease: 'power3.out',
                },
                cardStart + 0.25
              );
            }
          });
        }
      }

      // 4. Línea divisoria de izquierda a derecha (1.2s, power2.inOut)
      if (dividerRef.current) {
        gsap.fromTo(
          dividerRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.2,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: dividerRef.current,
              start: REVEAL_START,
              once: true,
            },
          }
        );
      }

      // 5. Columna izquierda · Límites (título en MeasuredMaskedLines + texto fade y 16px)
      if (limitsColRef.current && limitsBodyRef.current) {
        gsap.fromTo(
          limitsBodyRef.current,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay: 0.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: limitsColRef.current,
              start: REVEAL_START,
              once: true,
            },
          }
        );
      }

      // 6. Columna derecha · Fuentes (título con máscara + cada fuente en cascada rápida)
      if (sourcesColRef.current) {
        const items = sourceItemRefs.current.filter(
          (el): el is HTMLLIElement => el !== null
        );

        const sourcesTl = gsap.timeline({
          scrollTrigger: {
            trigger: sourcesColRef.current,
            start: REVEAL_START,
            once: true,
          },
        });

        if (sourcesTitleInnerRef.current) {
          sourcesTl.fromTo(
            sourcesTitleInnerRef.current,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.95,
              ease: 'power3.out',
            },
            0
          );
        }

        if (items.length > 0) {
          sourcesTl.fromTo(
            items,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.06,
              ease: 'power3.out',
            },
            0.15
          );
        }
      }
    },
    { scope: footerRef, dependencies: [prefersReducedMotion, isMobile] }
  );

  return (
    <section
      ref={footerRef}
      id={SECTION_8_DATA.id}
      aria-labelledby="support-footer-heading"
      className="relative z-10 w-full overflow-x-clip bg-green px-[clamp(20px,7.94vw,120px)] pt-[clamp(96px,7.4vw,112px)] pb-[clamp(56px,5.2vw,78px)] text-cream-text"
      {...(isInert ? ({ inert: '' } as Record<string, unknown>) : {})}
    >
      <div
        ref={contentParallaxRef}
        className="mx-auto w-full max-w-[1272px] will-change-transform"
      >
        {/* Bloque 1 · Apoyo */}
        <div
          ref={supportHeaderRef}
          className="flex flex-col items-center text-center"
        >
          <span className="mb-3 font-display text-[clamp(16px,1.32vw,20px)] font-normal tracking-[-0.1em] text-cream-text">
            {SECTION_8_DATA.support.marker}
          </span>

          <h2
            id="support-footer-heading"
            aria-label={SECTION_8_DATA.support.title}
            className="font-display text-[clamp(36px,3.704vw,56px)] font-normal leading-[1.25] tracking-[-0.1em] text-cream-text"
          >
            {disableMaskedLines ? (
              SECTION_8_DATA.support.title
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex flex-wrap justify-center gap-x-[0.22em]"
              >
                {titleWords.map((word, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] align-bottom"
                  >
                    <span
                      ref={(el) => {
                        titleWordRefs.current[idx] = el;
                      }}
                      className="inline-block will-change-transform"
                    >
                      {word}
                    </span>
                  </span>
                ))}
              </span>
            )}
          </h2>

          <MeasuredMaskedLines
            as="p"
            text={SECTION_8_DATA.support.intro}
            className="mt-[clamp(24px,3.17vw,48px)] max-w-[720px] font-body text-[clamp(17px,1.455vw,22px)] font-normal leading-[1.409] text-cream-text"
            triggerRef={supportHeaderRef}
            delay={0.15}
            stagger={0.08}
            duration={0.95}
            disabled={disableMaskedLines}
          />
        </div>

        {/* Cuatro tarjetas de líneas oficiales */}
        <div
          ref={cardsGridRef}
          className="mt-[clamp(32px,3.44vw,52px)] grid grid-cols-1 gap-[clamp(16px,1.59vw,24px)] min-[601px]:grid-cols-2 min-[1025px]:grid-cols-4"
        >
          {SECTION_8_DATA.support.cards.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                cardWrapperRefs.current[idx] = el;
              }}
              className="flex will-change-transform"
            >
              <article
                tabIndex={0}
                aria-label={`${card.label}, teléfono ${card.number}. ${card.description}`}
                style={{
                  backgroundColor: card.bgColor,
                  color: card.textColor,
                }}
                className={`flex min-h-[clamp(210px,18.65vw,282px)] w-full flex-col items-center justify-center gap-[10px] rounded-[28px] px-[clamp(20px,2.12vw,32px)] py-[clamp(22px,1.85vw,28px)] text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-text focus-visible:ring-offset-4 focus-visible:ring-offset-green ${
                  allowHover
                    ? 'transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-[6px] hover:shadow-[0_18px_40px_rgba(0,0,0,0.18)]'
                    : ''
                }`}
              >
                <span
                  data-card-inner
                  className="font-body text-[clamp(17px,1.257vw,19px)] font-semibold leading-[1.3]"
                >
                  {card.label}
                </span>

                <span
                  data-card-inner
                  className="whitespace-nowrap font-display text-[clamp(30px,2.91vw,44px)] font-normal leading-[1.182] tracking-[-0.1em]"
                >
                  {card.number}
                </span>

                <span
                  data-card-inner
                  className="font-body text-[clamp(16px,1.19vw,18px)] font-normal leading-[1.389]"
                >
                  {card.description}
                </span>
              </article>
            </div>
          ))}
        </div>

        {/* Línea divisoria */}
        <div
          ref={dividerRef}
          aria-hidden="true"
          className="mt-[clamp(48px,5.03vw,76px)] h-px w-full origin-left bg-cream-text/30 will-change-transform"
        />

        {/* Bloque 2 · Límites y fuentes */}
        <div className="mt-[clamp(40px,3.77vw,57px)] grid grid-cols-1 gap-y-12 min-[901px]:grid-cols-[minmax(0,480fr)_minmax(0,696fr)] min-[901px]:gap-x-[clamp(40px,6.35vw,96px)]">
          {/* Columna izquierda · Límites */}
          <div ref={limitsColRef}>
            <MeasuredMaskedLines
              as="h3"
              text={SECTION_8_DATA.limits.title}
              className="font-display text-[clamp(28px,2.646vw,40px)] font-normal leading-[1.2] tracking-[-0.1em] text-cream-text"
              triggerRef={limitsColRef}
              delay={0}
              stagger={0.08}
              duration={0.95}
              disabled={disableMaskedLines}
            />

            <p
              ref={limitsBodyRef}
              className="mt-[clamp(20px,2.12vw,32px)] font-body text-[clamp(16px,1.323vw,20px)] font-normal leading-[1.45] text-cream-text"
            >
              {SECTION_8_DATA.limits.body}
            </p>
          </div>

          {/* Columna derecha · Fuentes */}
          <div ref={sourcesColRef}>
            <h3 className="font-display text-[clamp(22px,1.852vw,28px)] font-normal leading-[1.214] tracking-[-0.1em] text-cream-text">
              {disableMaskedLines ? (
                SECTION_8_DATA.sources.title
              ) : (
                <span className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] align-bottom">
                  <span
                    ref={sourcesTitleInnerRef}
                    className="inline-block will-change-transform"
                  >
                    {SECTION_8_DATA.sources.title}
                  </span>
                </span>
              )}
            </h3>

            <ol className="mt-[clamp(16px,1.59vw,24px)] flex list-none flex-col gap-[12px] p-0">
              {SECTION_8_DATA.sources.items.map((item, idx) => {
                const url = 'url' in item ? (item.url as string | undefined) : undefined;
                return (
                  <li
                    key={item.id}
                    ref={(el) => {
                      sourceItemRefs.current[idx] = el;
                    }}
                    className="font-body text-[clamp(16px,1.124vw,17px)] font-normal leading-[1.353] text-cream-text/[0.88]"
                  >
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          allowHover
                            ? 'transition-colors duration-200 hover:text-cream-text hover:underline underline-offset-4'
                            : 'underline underline-offset-4'
                        }
                      >
                        {item.id} · {item.text}
                      </a>
                    ) : (
                      <>
                        {item.id} · {item.text}
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
