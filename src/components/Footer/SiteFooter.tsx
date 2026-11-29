import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FOOTER_DATA } from '../../data/footer';
import footerLeafSvg from '../../assets/svg/footer/footer-leaf.svg';
import footerBlobSvg from '../../assets/svg/footer/footer-blob.svg';

gsap.registerPlugin(ScrollTrigger);

const CURTAIN = true;
const IDLE_FLOAT = true;
const MOBILE_BREAKPOINT = 900;
// El SVG exportado de Figma (53:11) ya incorpora la inclinación visual final de −30,22°
const LEAF_FINAL_ROTATION = 0;

interface SiteFooterProps {
  prefersReducedMotion: boolean;
  isInert?: boolean;
}

export function SiteFooter({
  prefersReducedMotion,
  isInert = false,
}: SiteFooterProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const depthRef = useRef<HTMLDivElement>(null);

  const quoteMeasureRef = useRef<HTMLSpanElement>(null);
  const quoteLineRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const creditsLabelInnerRef = useRef<HTMLSpanElement>(null);
  const creditsNamesRef = useRef<HTMLParagraphElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);

  const leafRevealRef = useRef<HTMLDivElement>(null);
  const leafFloatRef = useRef<HTMLDivElement>(null);
  const blobRevealRef = useRef<HTMLDivElement>(null);
  const blobFloatRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1512, h: 900 }
  );

  const quoteWords = useMemo(() => FOOTER_DATA.quote.split(' '), []);
  const [quoteLines, setQuoteLines] = useState<string[][] | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const onResize = () => {
      setIsMobile(mq.matches);
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    onResize();
    mq.addEventListener('change', onResize);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq.removeEventListener('change', onResize);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Mide la altura real del contenido para validar la regla del 85 % del viewport y fijar la altura del wrapper en móvil
  useEffect(() => {
    const depthEl = depthRef.current;
    if (!depthEl) return;

    const updateHeight = () => {
      const depthH = depthEl.getBoundingClientRect().height;
      const bandH = bandRef.current
        ? bandRef.current.getBoundingClientRect().height
        : 0;
      const h = Math.ceil(isMobile ? depthH + bandH : depthH);
      if (h > 0) setMeasuredHeight(h);
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(depthEl);
    if (bandRef.current) ro.observe(bandRef.current);
    return () => ro.disconnect();
  }, [isMobile]);

  // Mide los saltos de línea reales de la frase para animar línea por línea con máscara
  useEffect(() => {
    if (prefersReducedMotion) {
      setQuoteLines(null);
      return;
    }

    const computeLines = () => {
      const measureEl = quoteMeasureRef.current;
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
          grouped.push([quoteWords[idx]]);
          currentTop = top;
        } else {
          grouped[grouped.length - 1].push(quoteWords[idx]);
        }
      });

      quoteLineRefs.current = [];
      setQuoteLines(grouped);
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
  }, [quoteWords, prefersReducedMotion, isMobile]);

  // Regla del 85 %: si el footer supera el 85 % del alto del viewport, desactiva la cortina
  const effectiveHeight = useMemo(() => {
    if (!isMobile) {
      return Math.round((viewport.w * 580) / 1512);
    }
    return measuredHeight;
  }, [isMobile, viewport.w, measuredHeight]);

  const isCurtainActive =
    CURTAIN &&
    !prefersReducedMotion &&
    effectiveHeight > 0 &&
    effectiveHeight <= viewport.h * 0.85;

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const curtain = curtainRef.current;
      const depth = depthRef.current;
      if (!wrapper || !curtain || !depth) return;

      // Accesibilidad: prefers-reduced-motion → bloque estático, todo visible
      if (prefersReducedMotion) {
        gsap.set(
          [
            curtain,
            depth,
            bandRef.current,
            creditsLabelInnerRef.current,
            creditsNamesRef.current,
            blobRevealRef.current,
            leafRevealRef.current,
          ].filter(Boolean),
          { clearProps: 'transform,opacity' }
        );
        if (leafRevealRef.current) {
          gsap.set(leafRevealRef.current, { rotation: LEAF_FINAL_ROTATION });
        }
        return;
      }

      const lines = quoteLineRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );

      // Flotación continua sutil (±4 px, ±2°, 8 s) sobre los wrappers internos
      let leafFloatTween: gsap.core.Tween | null = null;
      let blobFloatTween: gsap.core.Tween | null = null;

      if (IDLE_FLOAT) {
        if (leafFloatRef.current) {
          leafFloatTween = gsap.fromTo(
            leafFloatRef.current,
            { y: -4, rotation: -2 },
            {
              y: 4,
              rotation: 2,
              duration: 4,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              paused: isCurtainActive,
            }
          );
        }
        if (blobFloatRef.current) {
          blobFloatTween = gsap.fromTo(
            blobFloatRef.current,
            { y: 4, rotation: 2 },
            {
              y: -4,
              rotation: -2,
              duration: 4,
              delay: 0.6,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              paused: isCurtainActive,
            }
          );
        }
      }

      // Modo cortina (CURTAIN = true y altura <= 85 % del viewport)
      if (isCurtainActive) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (!IDLE_FLOAT) return;
              if (blobFloatTween) {
                if (self.progress >= 0.72) blobFloatTween.play();
                else blobFloatTween.pause(0);
              }
              if (leafFloatTween) {
                if (self.progress >= 0.9) leafFloatTween.play();
                else leafFloatTween.pause(0);
              }
            },
          },
        });

        // Efecto cortina: se mantiene visualmente quieto mientras el wrapper sube
        tl.fromTo(
          curtain,
          { yPercent: -100 },
          { yPercent: 0, duration: 1, ease: 'none' },
          0
        );

        // 6. Profundidad general del contenido interior (yPercent -6 → 0)
        tl.fromTo(
          depth,
          { yPercent: -6 },
          { yPercent: 0, duration: 1, ease: 'none' },
          0
        );

        // 1. La franja amarilla permanece fija desde el inicio pegada al borde inferior
        if (bandRef.current) {
          gsap.set(bandRef.current, { clearProps: 'transform,opacity' });
        }

        // 2. 25–50 %: créditos («Realizado por:» desde máscara + nombres con 0.1 de retraso)
        if (creditsLabelInnerRef.current) {
          tl.fromTo(
            creditsLabelInnerRef.current,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.2, ease: 'power2.out' },
            0.25
          );
        }
        if (creditsNamesRef.current) {
          tl.fromTo(
            creditsNamesRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.15, ease: 'power2.out' },
            0.35
          );
        }

        // 3. 40–75 %: mancha naranja (scale 0.5 → 1 y rotate +20° → 0 desde su centro)
        if (blobRevealRef.current) {
          tl.fromTo(
            blobRevealRef.current,
            {
              scale: 0.5,
              rotation: 20,
              opacity: 0,
              transformOrigin: '50% 50%',
            },
            {
              scale: 1,
              rotation: 0,
              opacity: 1,
              duration: 0.35,
              ease: 'power2.out',
            },
            0.4
          );
        }

        // 4. 50–90 %: frase línea por línea desde máscara (stagger 0.08, power2.out)
        if (lines.length > 0) {
          const lineDuration = Math.max(
            0.18,
            0.4 - Math.max(0, lines.length - 1) * 0.08
          );
          tl.fromTo(
            lines,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: lineDuration,
              stagger: 0.08,
              ease: 'power2.out',
            },
            0.5
          );
        }

        // 5. 55–95 %: hoja verde (scale 0.5 → 1, rotate -15° respecto a su rotación final, origen en base)
        if (leafRevealRef.current) {
          tl.fromTo(
            leafRevealRef.current,
            {
              scale: 0.5,
              rotation: LEAF_FINAL_ROTATION - 15,
              opacity: 0,
              transformOrigin: '50% 88%',
            },
            {
              scale: 1,
              rotation: LEAF_FINAL_ROTATION,
              opacity: 1,
              duration: 0.4,
              ease: 'power2.out',
            },
            0.55
          );
        }

        return;
      }

      // Fallback (cuando el footer supera el 85 % del viewport): bloque normal con reveals por scroll
      gsap.set([curtain, depth], { yPercent: 0 });

      const fallbackTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 82%',
          once: true,
        },
      });

      if (leafRevealRef.current) {
        fallbackTl.fromTo(
          leafRevealRef.current,
          {
            scale: 0.5,
            rotation: LEAF_FINAL_ROTATION - 15,
            opacity: 0,
            transformOrigin: '50% 88%',
          },
          {
            scale: 1,
            rotation: LEAF_FINAL_ROTATION,
            opacity: 1,
            duration: 0.9,
            ease: 'power2.out',
          },
          0
        );
      }

      if (lines.length > 0) {
        fallbackTl.fromTo(
          lines,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power2.out',
          },
          0.1
        );
      }

      if (blobRevealRef.current) {
        fallbackTl.fromTo(
          blobRevealRef.current,
          {
            scale: 0.5,
            rotation: 20,
            opacity: 0,
            transformOrigin: '50% 50%',
          },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power2.out',
          },
          0.2
        );
      }

      if (creditsLabelInnerRef.current) {
        fallbackTl.fromTo(
          creditsLabelInnerRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, ease: 'power2.out' },
          0.3
        );
      }

      if (creditsNamesRef.current) {
        fallbackTl.fromTo(
          creditsNamesRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' },
          0.4
        );
      }

      if (bandRef.current) {
        fallbackTl.fromTo(
          bandRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' },
          0.45
        );
      }
    },
    {
      scope: wrapperRef,
      dependencies: [prefersReducedMotion, isCurtainActive, quoteLines, isMobile],
    }
  );

  // Refresca ScrollTrigger tras cambiar altura medida o modo cortina
  useEffect(() => {
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [isCurtainActive, measuredHeight]);

  return (
    <footer
      ref={wrapperRef}
      id="footer-final"
      aria-label="Cierre y créditos"
      style={
        isCurtainActive && isMobile && measuredHeight > 0
          ? { height: `${measuredHeight}px` }
          : undefined
      }
      className={`footer-reveal relative w-full overflow-hidden bg-[#b63d2b] text-cream-text ${
        !isMobile ? 'aspect-[1512/580]' : ''
      }`}
      {...(isInert ? ({ inert: '' } as Record<string, unknown>) : {})}
    >
      <div
        ref={curtainRef}
        className={
          isCurtainActive
            ? 'absolute inset-0 flex flex-col justify-between will-change-transform'
            : 'relative flex h-full w-full flex-col justify-between'
        }
      >
        <div
          ref={depthRef}
          className={`relative w-full will-change-transform ${
            !isMobile ? 'h-full' : 'pt-[72px]'
          }`}
        >
          {/* Área roja principal */}
          <div
            className={
              !isMobile
                ? 'relative h-full w-full'
                : 'relative flex flex-col items-center px-6 pb-[48px]'
            }
          >
            {/* Hoja verde (SVG 53:11) — DETRÁS de la frase */}
            <div
              aria-hidden="true"
              className={
                !isMobile
                  ? 'pointer-events-none absolute left-[14.02%] top-[6.55%] z-0 flex h-[37.31%] w-[15.17%] items-center justify-center'
                  : 'pointer-events-none absolute left-[6%] top-[-18px] z-0 flex h-[96px] w-[104px] items-center justify-center'
              }
            >
              <div
                ref={leafFloatRef}
                className="flex h-full w-full items-center justify-center will-change-transform"
              >
                <div
                  ref={leafRevealRef}
                  style={{
                    transform: prefersReducedMotion
                      ? `rotate(${LEAF_FINAL_ROTATION}deg)`
                      : undefined,
                  }}
                  className="h-[67.01%] w-[74.98%] will-change-transform"
                >
                  <img
                    src={footerLeafSvg}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full select-none object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Mancha naranja (SVG 53:13) — DETRÁS de la frase */}
            <div
              aria-hidden="true"
              className={
                !isMobile
                  ? 'pointer-events-none absolute left-[74.07%] top-[37.41%] z-0 h-[22.55%] w-[8.6%]'
                  : 'pointer-events-none absolute right-[6%] top-[106px] z-0 h-[68px] w-[68px]'
              }
            >
              <div
                ref={blobFloatRef}
                className="h-full w-full will-change-transform"
              >
                <div
                  ref={blobRevealRef}
                  className="h-full w-full will-change-transform"
                >
                  <img
                    src={footerBlobSvg}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full select-none object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Frase principal */}
            <p
              aria-label={FOOTER_DATA.quote}
              className={
                !isMobile
                  ? 'absolute left-1/2 top-[19.14%] z-10 w-[56.75%] -translate-x-1/2 text-center font-display text-[clamp(40px,5.291vw,80px)] font-normal leading-[1.25] tracking-[-0.1em] text-cream-text'
                  : 'relative z-10 mx-auto max-w-[94%] text-center font-display text-[clamp(34px,8.6vw,48px)] font-normal leading-[1.2] tracking-[-0.1em] text-cream-text'
              }
            >
              {prefersReducedMotion ? (
                FOOTER_DATA.quote
              ) : (
                <>
                  {/* Capa invisible para medir saltos de línea reales */}
                  <span
                    ref={quoteMeasureRef}
                    aria-hidden="true"
                    className="pointer-events-none invisible block select-none"
                  >
                    {quoteWords.map((word, idx) => (
                      <span key={`${word}-${idx}`} data-word-idx={idx}>
                        {word}
                        {idx < quoteWords.length - 1 ? ' ' : ''}
                      </span>
                    ))}
                  </span>

                  {/* Líneas medidas con máscara */}
                  {quoteLines && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 block"
                    >
                      {quoteLines.map((lineWords, lineIdx) => (
                        <span
                          key={lineIdx}
                          className="-mx-[0.06em] block overflow-hidden px-[0.06em]"
                        >
                          <span
                            ref={(el) => {
                              quoteLineRefs.current[lineIdx] = el;
                            }}
                            className="block will-change-transform"
                          >
                            {lineWords.join(' ')}
                          </span>
                        </span>
                      ))}
                    </span>
                  )}
                </>
              )}
            </p>

            {/* Créditos */}
            <div
              className={
                !isMobile
                  ? 'absolute left-1/2 top-[62.41%] z-10 flex w-[84.13%] -translate-x-1/2 flex-col items-center gap-[8px] text-center'
                  : 'relative z-10 mt-10 flex w-full flex-col items-center gap-[8px] text-center'
              }
            >
              <p className="font-display text-[clamp(20px,1.852vw,28px)] font-normal leading-[1.214] tracking-[-0.1em] text-cream-text">
                {prefersReducedMotion ? (
                  FOOTER_DATA.creditsLabel
                ) : (
                  <span className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] align-bottom">
                    <span
                      ref={creditsLabelInnerRef}
                      className="inline-block will-change-transform"
                    >
                      {FOOTER_DATA.creditsLabel}
                    </span>
                  </span>
                )}
              </p>

              <p
                ref={creditsNamesRef}
                className="font-body text-[clamp(16px,1.124vw,17px)] font-normal leading-[1.353] text-cream-text/[0.88]"
              >
                {FOOTER_DATA.creditsNames}
              </p>
            </div>
          </div>
        </div>

        {/* Franja amarilla inferior: fuera de depthRef para mantenerse fija al borde inferior */}
        <div
          ref={bandRef}
          className={
            !isMobile
              ? 'absolute inset-x-0 bottom-0 z-20 flex h-[4.96vw] min-h-[60px] w-full items-center justify-center bg-[#e1bc4e] px-4'
              : 'relative z-20 flex min-h-[68px] w-full items-center justify-center bg-[#e1bc4e] px-4 py-3'
          }
        >
          <p className="text-center font-body text-[clamp(24px,1.653vw,25px)] font-normal leading-[1.3] text-[#6d5601]">
            {FOOTER_DATA.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
