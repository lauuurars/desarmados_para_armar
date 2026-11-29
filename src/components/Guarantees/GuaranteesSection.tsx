import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SECTION_6_DATA } from '../../data/section6';
import { FlipCard, type FlipCardHandle } from './FlipCard';

gsap.registerPlugin(ScrollTrigger);

const SCRUB = 0.8;
const REVEAL_START = 'top 88%';
const REVEAL_END = 'clamp(top 58%)';
const MOBILE_BREAKPOINT = 900;

interface GuaranteesSectionProps {
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
}

interface WordToken {
  text: string;
  isItalic: boolean;
}

function tokenizeText(text: string, italicWord?: string): WordToken[] {
  return text.split(' ').map((word) => ({
    text: word,
    isItalic: Boolean(
      italicWord &&
        word.replace(/[.,;:«»¿?¡!]/g, '').toLowerCase() ===
          italicWord.toLowerCase()
    ),
  }));
}

function renderTokens(list: WordToken[]) {
  return list.map((token, idx) => (
    <span key={`${token.text}-${idx}`}>
      {token.isItalic ? (
        <em className="font-medium italic">{token.text}</em>
      ) : (
        token.text
      )}
      {idx < list.length - 1 ? ' ' : ''}
    </span>
  ));
}

function MaskedLinesBlock({
  text,
  italicWord,
  className,
  style,
  prefersReducedMotion,
  isMobile,
}: {
  text: string;
  italicWord?: string;
  className?: string;
  style?: React.CSSProperties;
  prefersReducedMotion: boolean;
  isMobile: boolean;
}) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const lineInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tokens = useMemo(
    () => tokenizeText(text, italicWord),
    [text, italicWord]
  );
  const [lines, setLines] = useState<WordToken[][] | null>(null);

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
  }, [tokens, prefersReducedMotion, isMobile]);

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
      aria-label={text}
      className={`relative ${className ?? ''}`}
      style={style}
    >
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

export function GuaranteesSection({
  isFinePointer,
  prefersReducedMotion,
}: GuaranteesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const creamBgRef = useRef<HTMLDivElement>(null);

  const markerRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const subheadRef = useRef<HTMLHeadingElement>(null);
  const subheadInnerRef = useRef<HTMLSpanElement>(null);

  const cardsRowRef = useRef<HTMLDivElement>(null);
  const cardEntranceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flipCardHandles = useRef<(FlipCardHandle | null)[]>([]);

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= MOBILE_BREAKPOINT;
  });

  const [cardsReady, setCardsReady] = useState(prefersReducedMotion);
  const touchNudgedRef = useRef(false);

  // Z-index dinámico para que la última tarjeta clickeada quede al frente
  const zCounterRef = useRef(30);
  const [cardZIndices, setCardZIndices] = useState<number[]>(() =>
    SECTION_6_DATA.cards.map((c) => c.baseZ)
  );

  const bringCardToFront = (index: number) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setCardZIndices((prev) =>
      prev.map((z, i) => (i === index ? nextZ : z))
    );
  };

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
    if (prefersReducedMotion) setCardsReady(true);
  }, [prefersReducedMotion]);

  const titlePrefixWords = useMemo(
    () => SECTION_6_DATA.titlePrefix.trim().split(' '),
    []
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      if (prefersReducedMotion) {
        if (creamBgRef.current) gsap.set(creamBgRef.current, { opacity: 1 });
        setCardsReady(true);
        return;
      }

      // 0. Transición suave del fondo verde (#315132) al crema (#f1edde)
      if (creamBgRef.current) {
        gsap.fromTo(
          creamBgRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 100%',
              end: 'top 40%',
              scrub: true,
            },
          }
        );
      }

      // 1. Marcador [04], título palabra por palabra y subrayado rojo de «Futuro»
      if (markerRef.current) {
        gsap.fromTo(
          markerRef.current,
          { opacity: 0, y: 14 },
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
      const underlinePath = underlinePathRef.current;

      if (titleRef.current) {
        if (isMobile) {
          gsap.fromTo(
            titleRef.current,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: titleRef.current,
                start: REVEAL_START,
                end: REVEAL_END,
                scrub: SCRUB,
              },
            }
          );
          if (underlinePath) {
            const len = underlinePath.getTotalLength();
            gsap.fromTo(
              underlinePath,
              { strokeDasharray: len, strokeDashoffset: len },
              {
                strokeDashoffset: 0,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: titleRef.current,
                  start: 'top 80%',
                  end: 'clamp(top 55%)',
                  scrub: SCRUB,
                },
              }
            );
          }
        } else {
          const titleTl = gsap.timeline({
            scrollTrigger: {
              trigger: titleRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          });

          titleTl.fromTo(
            words,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.65,
              ease: 'power2.out',
            },
            0
          );

          if (underlinePath) {
            const len = underlinePath.getTotalLength();
            gsap.set(underlinePath, {
              strokeDasharray: len,
              strokeDashoffset: len,
            });
            titleTl.to(
              underlinePath,
              {
                strokeDashoffset: 0,
                duration: 0.45,
                ease: 'power2.out',
              },
              0.72
            );
          }
        }
      }

      // 2. Subtítulo «El Estado debe garantizar:» con máscara
      if (subheadRef.current && subheadInnerRef.current) {
        gsap.fromTo(
          subheadInnerRef.current,
          isMobile ? { opacity: 0, y: 24 } : { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: subheadRef.current,
              start: REVEAL_START,
              end: REVEAL_END,
              scrub: SCRUB,
            },
          }
        );
      }

      // 3. Entrada en cascada de las 3 tarjetas (amarilla, naranja, oliva)
      const entranceNodes = cardEntranceRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );

      if (cardsRowRef.current && entranceNodes.length > 0) {
        if (isMobile) {
          entranceNodes.forEach((node, idx) => {
            gsap.fromTo(
              node,
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: node,
                  start: REVEAL_START,
                  end: REVEAL_END,
                  scrub: SCRUB,
                  onUpdate: (self) => {
                    if (self.progress >= 0.8) {
                      setCardsReady(true);
                      if (idx === 0 && !isFinePointer && !touchNudgedRef.current) {
                        touchNudgedRef.current = true;
                        flipCardHandles.current.forEach((h, i) => {
                          window.setTimeout(() => h?.playTouchNudge(), i * 160);
                        });
                      }
                    }
                  },
                },
              }
            );
          });
        } else {
          const extraRotations = [-8, 8, -8];
          const cardsTl = gsap.timeline({
            scrollTrigger: {
              trigger: cardsRowRef.current,
              start: 'top 90%',
              end: 'clamp(top 46%)',
              scrub: SCRUB,
              onUpdate: (self) => {
                if (self.progress >= 0.82) {
                  setCardsReady(true);
                  if (!isFinePointer && !touchNudgedRef.current) {
                    touchNudgedRef.current = true;
                    flipCardHandles.current.forEach((h, i) => {
                      window.setTimeout(() => h?.playTouchNudge(), i * 180);
                    });
                  }
                }
              },
            },
          });

          entranceNodes.forEach((node, idx) => {
            cardsTl.fromTo(
              node,
              {
                y: 80,
                rotation: extraRotations[idx] ?? 8,
                scale: 0.92,
                opacity: 0,
              },
              {
                y: 0,
                rotation: 0,
                scale: 1,
                opacity: 1,
                duration: 0.7,
                ease: 'power2.out',
              },
              idx * 0.16
            );
          });
        }
      }
    },
    {
      scope: sectionRef,
      dependencies: [prefersReducedMotion, isMobile, isFinePointer],
    }
  );

  return (
    <section
      id={SECTION_6_DATA.id}
      ref={sectionRef}
      className="relative isolate w-full overflow-x-clip bg-green text-green"
    >
      {/* Capa crema #f1edde que interpola suavemente desde el verde anterior */}
      <div
        ref={creamBgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cream-text will-change-[opacity]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1512px] flex-col items-center px-6 pb-[clamp(72px,7vw,116px)] pt-[clamp(112px,8vw,132px)] text-center">
        {/* [04] */}
        <p
          ref={markerRef}
          className="font-display tracking-[-0.1em] text-green"
          style={{ fontSize: 'clamp(15px, 1.32vw, 20px)' }}
        >
          {SECTION_6_DATA.marker}
        </p>

        {/* Título: «Que cuidar No cueste el Futuro» + subrayado rojo bajo «Futuro» */}
        <h2
          ref={titleRef}
          aria-label={SECTION_6_DATA.titleFull}
          className="mt-[clamp(6px,0.6vw,10px)] font-display font-normal tracking-[-0.1em] text-green md:whitespace-nowrap"
          style={{
            fontSize: 'clamp(36px, 5.29vw, 80px)',
            lineHeight: '1.15',
          }}
        >
          {prefersReducedMotion || isMobile ? (
            <>
              {SECTION_6_DATA.titlePrefix}
              <span className="relative inline-block">
                <span>{SECTION_6_DATA.titleHighlight}</span>
                <svg
                  viewBox="0 0 136 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[4px] left-0 h-auto w-full overflow-visible"
                >
                  <path
                    ref={underlinePathRef}
                    d="M1.85902 2.93778C1.9519 2.93778 2.04478 2.93778 19.5538 2.65914C37.0627 2.38051 71.985 1.82324 89.5573 1.86123C107.13 1.89923 106.294 2.54938 105.399 3.07006C100.135 6.13236 93.8058 8.93828 93.4244 9.59406C93.6932 9.87833 94.9006 10.0641 101.792 9.55607C108.683 9.04805 121.222 7.84063 134.14 6.59662"
                    stroke="#B63D2B"
                    strokeWidth="3.71871"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </>
          ) : (
            <>
              {titlePrefixWords.map((word, idx) => (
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
                  </span>{' '}
                </span>
              ))}
              <span aria-hidden="true" className="relative inline-block">
                <span className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] align-top">
                  <span
                    ref={(el) => {
                      titleWordRefs.current[titlePrefixWords.length] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {SECTION_6_DATA.titleHighlight}
                  </span>
                </span>
                <svg
                  viewBox="0 0 136 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[6px] left-0 h-auto w-full overflow-visible"
                >
                  <path
                    ref={underlinePathRef}
                    d="M1.85902 2.93778C1.9519 2.93778 2.04478 2.93778 19.5538 2.65914C37.0627 2.38051 71.985 1.82324 89.5573 1.86123C107.13 1.89923 106.294 2.54938 105.399 3.07006C100.135 6.13236 93.8058 8.93828 93.4244 9.59406C93.6932 9.87833 94.9006 10.0641 101.792 9.55607C108.683 9.04805 121.222 7.84063 134.14 6.59662"
                    stroke="#B63D2B"
                    strokeWidth="3.71871"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </>
          )}
        </h2>

        {/* Párrafo 1 (ancho 629 px a 1512 px) */}
        <div className="mt-[clamp(24px,2.4vw,38px)] w-full max-w-[629px]">
          <MaskedLinesBlock
            text={SECTION_6_DATA.paragraph1.text}
            italicWord={SECTION_6_DATA.paragraph1.italicWord}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={isMobile}
            className="text-center font-body font-normal leading-[1.32] text-green"
            style={{ fontSize: 'clamp(17px, 1.65vw, 25px)' }}
          />
        </div>

        {/* Subtítulo: «El Estado debe garantizar:» */}
        <h3
          ref={subheadRef}
          className="mt-[clamp(36px,4.1vw,64px)] overflow-hidden font-display font-normal tracking-[-0.1em] text-green"
          style={{
            fontSize: 'clamp(26px, 2.65vw, 40px)',
            lineHeight: '1.3',
          }}
        >
          <span
            ref={subheadInnerRef}
            className="inline-block will-change-transform"
          >
            {SECTION_6_DATA.subhead}
          </span>
        </h3>

        {/* Tres tarjetas interactivas (fila con solape ~40 px en escritorio; columna en <= 900 px) */}
        <div
          ref={cardsRowRef}
          className={
            isMobile
              ? 'mt-10 flex w-full flex-col items-center gap-8'
              : 'mt-[clamp(44px,4.5vw,72px)] flex w-full items-center justify-center'
          }
        >
          {SECTION_6_DATA.cards.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                cardEntranceRefs.current[idx] = el;
              }}
              className={
                isMobile
                  ? 'flex w-full justify-center will-change-transform'
                  : 'relative -mx-[1.32vw] will-change-transform'
              }
              style={{
                zIndex: cardZIndices[idx],
              }}
            >
              <FlipCard
                ref={(el) => {
                  flipCardHandles.current[idx] = el;
                }}
                card={card}
                isMobile={isMobile}
                isFinePointer={isFinePointer}
                prefersReducedMotion={prefersReducedMotion}
                interactiveReady={cardsReady}
                zIndex={cardZIndices[idx]}
                onBringToFront={() => bringCardToFront(idx)}
              />
            </div>
          ))}
        </div>

        {/* Párrafo 2 (ancho 589 px a 1512 px) */}
        <div className="mt-[clamp(56px,7.2vw,112px)] w-full max-w-[589px]">
          <MaskedLinesBlock
            text={SECTION_6_DATA.paragraph2.text}
            italicWord={SECTION_6_DATA.paragraph2.italicWord}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={isMobile}
            className="text-center font-body font-normal leading-[1.32] text-green"
            style={{ fontSize: 'clamp(17px, 1.65vw, 25px)' }}
          />
        </div>
      </div>
    </section>
  );
}
