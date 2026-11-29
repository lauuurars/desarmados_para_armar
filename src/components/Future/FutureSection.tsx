import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SITE_COPY } from '../../data/copy';
import {
  FUTURE_MEDIA,
  ORBIT_BLOBS,
  ORBIT_PHOTOS,
} from '../../data/futureSection';

gsap.registerPlugin(ScrollTrigger);

interface FutureSectionProps {
  prefersReducedMotion: boolean;
  onDarkOverlayChange: (isDark: boolean) => void;
}

export function FutureSection({
  prefersReducedMotion,
  onDarkOverlayChange,
}: FutureSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // Acto 1: Órbita circular
  const orbitRingRef = useRef<HTMLDivElement>(null);
  const orbitIntroRef = useRef<HTMLDivElement>(null);
  const orbitOtherRefs = useRef<(HTMLElement | null)[]>([]);
  const orbitInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const orbitTargetThumbRef = useRef<HTMLDivElement | null>(null);

  // Acto 2: Foto del salón separándose -> centro -> pantalla completa + 38:56
  const zoomBoxRef = useRef<HTMLDivElement>(null);
  const zoomScrimRef = useRef<HTMLDivElement>(null);
  const studyContainerRef = useRef<HTMLDivElement>(null);
  const studyTitleRef = useRef<HTMLHeadingElement>(null);
  const studyUnderlineRef = useRef<SVGPathElement>(null);
  const studyPhotoWrapRef = useRef<HTMLDivElement>(null);
  const studyBlobRef = useRef<HTMLImageElement>(null);
  const studyP1Ref = useRef<HTMLParagraphElement>(null);
  const studyP2Ref = useRef<HTMLParagraphElement>(null);

  // Acto 3: Corredor + 2 textos (38:57 y 38:58)
  const corridorLayerRef = useRef<HTMLDivElement>(null);
  const corridorImgRef = useRef<HTMLImageElement>(null);
  const corridorScrimRef = useRef<HTMLDivElement>(null);
  const corridorLeadRef = useRef<HTMLParagraphElement>(null);
  const corridorQuoteWrapRef = useRef<HTMLDivElement>(null);
  const corridorSpeakerRef = useRef<HTMLParagraphElement>(null);
  const corridorQuoteRef = useRef<HTMLQuoteElement>(null);

  // Acto 4: Zoom-In del rectángulo crema + Zoom-Out de la foto (estilo Walton)
  const creamBoxRef = useRef<HTMLDivElement>(null);
  const closingTextRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion) {
        onDarkOverlayChange(false);
        return;
      }

      const section = sectionRef.current;
      if (!section) return;

      const otherOrbitEls = orbitOtherRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      const innerOrbitEls = orbitInnerRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );

      // Posición inicial exacta de la foto del salón (orbit-6: 43%, 87%) relativa al centro (50%, 50%)
      const getThumbStart = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        return {
          x: -0.07 * vw,
          y: 0.37 * vh,
          scale: vw < 768 ? 0.22 : 0.115,
        };
      };

      // Estado inicial explícito de todas las capas
      gsap.set(orbitRingRef.current, {
        rotation: -52,
        scale: 0.72,
        opacity: 0,
        transformOrigin: '50% 50%',
      });
      gsap.set(innerOrbitEls, { rotation: 52 });
      gsap.set(orbitIntroRef.current, { opacity: 0, y: 24 });

      gsap.set(zoomBoxRef.current, {
        opacity: 0,
        x: () => getThumbStart().x,
        y: () => getThumbStart().y,
        scale: () => getThumbStart().scale,
        transformOrigin: '50% 50%',
      });
      gsap.set(zoomScrimRef.current, { opacity: 0 });
      gsap.set(studyContainerRef.current, { opacity: 1, y: 0 });
      gsap.set(
        [
          studyTitleRef.current,
          studyPhotoWrapRef.current,
          studyP1Ref.current,
          studyP2Ref.current,
        ],
        { opacity: 0, y: 26 }
      );
      gsap.set(studyBlobRef.current, { opacity: 0, scale: 0.7 });

      const underlinePath = studyUnderlineRef.current;
      if (underlinePath) {
        const len = underlinePath.getTotalLength();
        gsap.set(underlinePath, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
      }

      gsap.set(corridorLayerRef.current, { opacity: 0 });
      gsap.set(corridorImgRef.current, { scale: 1.12, opacity: 1 });
      gsap.set(corridorScrimRef.current, { opacity: 1 });
      gsap.set(corridorLeadRef.current, { opacity: 0, y: 24 });
      gsap.set([corridorSpeakerRef.current, corridorQuoteRef.current], {
        opacity: 0,
        y: 24,
      });

      gsap.set(creamBoxRef.current, {
        opacity: 0,
        scale: 0.06,
        transformOrigin: '50% 50%',
      });
      gsap.set(closingTextRef.current, {
        opacity: 0,
        scale: 0.94,
        y: 12,
      });

      let lastDarkState = false;
      const emitDark = (next: boolean) => {
        if (next !== lastDarkState) {
          lastDarkState = next;
          onDarkOverlayChange(next);
        }
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * 6.8}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            // Botón claro sobre fotos oscuras (desde expansión completa hasta que el recuadro crema cubre todo)
            emitDark(p >= 0.3 && p <= 0.92);
          },
          onLeave: () => emitDark(false),
          onLeaveBack: () => emitDark(false),
        },
      });

      // ──────────────────────────────────────────────────────────────────
      // ACTO 1 (0 → 2.2): Movimiento circular estilo Walton + texto [01]
      // ──────────────────────────────────────────────────────────────────
      tl.to(
        orbitRingRef.current,
        {
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 1.8,
          ease: 'power2.out',
        },
        0
      )
        .to(
          innerOrbitEls,
          {
            rotation: 0,
            duration: 1.8,
            ease: 'power2.out',
          },
          0
        )
        .to(
          orbitIntroRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: 'power2.out',
          },
          0.35
        );

      // ──────────────────────────────────────────────────────────────────
      // ACTO 2A (2.2 → 3.3): La foto del salón se separa del resto y viaja al centro
      // ──────────────────────────────────────────────────────────────────
      tl.to(
        [orbitIntroRef.current, ...otherOrbitEls],
        {
          opacity: 0,
          y: -38,
          scale: 0.92,
          duration: 0.85,
          ease: 'power2.inOut',
        },
        2.2
      )
        .to(
          zoomBoxRef.current,
          {
            opacity: 1,
            duration: 0.12,
            ease: 'none',
          },
          2.2
        )
        .to(
          orbitTargetThumbRef.current,
          {
            opacity: 0,
            duration: 0.12,
            ease: 'none',
          },
          2.22
        )
        .to(
          zoomBoxRef.current,
          {
            x: 0,
            y: 0,
            scale: () => (window.innerWidth < 768 ? 0.42 : 0.24),
            duration: 0.95,
            ease: 'power2.inOut',
          },
          2.25
        )
        // ────────────────────────────────────────────────────────────────
        // ACTO 2B (3.2 → 4.2): Desde el centro se amplía a pantalla completa + velo oscuro
        // ────────────────────────────────────────────────────────────────
        .to(
          zoomBoxRef.current,
          {
            scale: 1,
            duration: 1.0,
            ease: 'power2.inOut',
          },
          3.2
        )
        .to(
          zoomScrimRef.current,
          {
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
          },
          3.65
        )
        // Elementos de 38:56 apareciendo uno por uno con el scroll
        .to(
          studyTitleRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          4.25
        );

      if (underlinePath) {
        tl.to(
          underlinePath,
          {
            strokeDashoffset: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          4.6
        );
      }

      tl.to(
        studyPhotoWrapRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        },
        4.9
      )
        .to(
          studyBlobRef.current,
          {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: 'power2.out',
          },
          5.2
        )
        .to(
          studyP1Ref.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          5.4
        )
        .to(
          studyP2Ref.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          5.85
        );

      // ──────────────────────────────────────────────────────────────────
      // ACTO 3 (6.8 → 10.4): Corredor sobrepuesto + 2 textos (38:57 y 38:58)
      // ──────────────────────────────────────────────────────────────────
      tl.to(
        studyContainerRef.current,
        {
          opacity: 0,
          y: -24,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        6.8
      )
        .to(
          corridorLayerRef.current,
          {
            opacity: 1,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          6.95
        )
        .to(
          corridorImgRef.current,
          {
            scale: 1.06,
            duration: 1.1,
            ease: 'power2.out',
          },
          6.95
        )
        .to(
          corridorLeadRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
          },
          7.65
        )
        .to(
          corridorLeadRef.current,
          {
            opacity: 0,
            y: -20,
            duration: 0.55,
            ease: 'power2.in',
          },
          8.75
        )
        .to(
          corridorSpeakerRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
          },
          9.15
        )
        .to(
          corridorQuoteRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
          },
          9.45
        );

      // ──────────────────────────────────────────────────────────────────
      // ACTO 4 (10.5 → 13.3): Zoom-In del rectángulo crema + Zoom-Out de la foto
      // (estilo Walton "Let's go deeper...") hasta fusionarse con el fondo crema
      // ──────────────────────────────────────────────────────────────────
      tl.to(
        corridorQuoteWrapRef.current,
        {
          opacity: 0,
          y: -18,
          duration: 0.5,
          ease: 'power2.in',
        },
        10.5
      )
        // Foto del corredor hace ZOOM OUT continuo mientras se atenúa
        .to(
          corridorImgRef.current,
          {
            scale: 0.84,
            opacity: 0.15,
            duration: 2.2,
            ease: 'power2.inOut',
          },
          10.75
        )
        .to(
          corridorScrimRef.current,
          {
            opacity: 0,
            duration: 2.0,
            ease: 'power2.inOut',
          },
          10.9
        )
        // Fondo del salón subyacente también desaparece para que no asome
        .to(
          zoomBoxRef.current,
          {
            opacity: 0,
            duration: 0.4,
            ease: 'none',
          },
          10.75
        )
        // Rectángulo crema aparece progresivamente y hace ZOOM IN
        .to(
          creamBoxRef.current,
          {
            opacity: 1,
            scale: () => (window.innerWidth < 768 ? 0.84 : 0.54),
            duration: 1.05,
            ease: 'power2.out',
          },
          10.8
        )
        // Texto aparece cuando el recuadro ya está en tamaño mediano (sin [02])
        .to(
          closingTextRef.current,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
          },
          11.4
        )
        // Rectángulo crema termina su ZOOM IN cubriendo el 100% de la pantalla
        .to(
          creamBoxRef.current,
          {
            scale: 1.04,
            duration: 1.0,
            ease: 'power2.inOut',
          },
          11.95
        )
        .to(
          corridorLayerRef.current,
          {
            opacity: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          12.35
        )
        .to({}, { duration: 0.4 });

      return () => {
        emitDark(false);
      };
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  // ────────────────────────────────────────────────────────────────────────
  // Modo accesible: prefers-reduced-motion (flujo vertical limpio sin pin)
  // ────────────────────────────────────────────────────────────────────────
  if (prefersReducedMotion) {
    return (
      <section
        id="seccion-3"
        ref={sectionRef}
        className="w-full bg-cream text-green"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col items-center px-6 py-24 text-center">
          <p className="font-display text-xl tracking-[-0.1em]">
            {SITE_COPY.future.index01}
          </p>
          <h2
            className="mt-2 font-display font-normal tracking-[-0.1em]"
            style={{
              fontSize: 'clamp(34px, 4.3vw, 66px)',
              lineHeight: 'var(--leading-roots-title)',
            }}
          >
            {SITE_COPY.future.title}
          </h2>
          <p className="mt-5 max-w-[480px] font-body text-lg leading-relaxed">
            {SITE_COPY.future.introPrefix}
            <em className="italic">{SITE_COPY.future.introItalic1}</em>
            {SITE_COPY.future.introMiddle}
            <em className="italic">{SITE_COPY.future.introItalic2}</em>
            {SITE_COPY.future.introSuffix}
          </p>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {ORBIT_PHOTOS.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden"
                style={{ aspectRatio: photo.aspectRatio }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden py-24 text-cream-text">
          <img
            src={FUTURE_MEDIA.zoomPhoto.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#030303]/70"
          />
          <div className="relative z-10 mx-auto max-w-[1240px] px-6">
            <h3
              className="text-center font-display font-normal tracking-[-0.1em]"
              style={{
                fontSize: 'var(--text-roots-title)',
                lineHeight: 'var(--leading-roots-title)',
              }}
            >
              {SITE_COPY.future.studyTitlePrefix}
              <span className="relative inline-block">
                {SITE_COPY.future.studyTitleHighlight}
              </span>
            </h3>
            <div className="mt-12 grid items-center gap-10 md:grid-cols-[390px_1fr]">
              <img
                src={FUTURE_MEDIA.guapiSchool.src}
                alt={FUTURE_MEDIA.guapiSchool.alt}
                className="mx-auto w-full max-w-[393px] object-cover"
              />
              <div className="space-y-6 font-body text-[clamp(20px,1.85vw,28px)] leading-snug">
                <p>
                  {SITE_COPY.future.studyParagraph1Prefix}
                  <em className="font-medium italic">
                    {SITE_COPY.future.studyParagraph1Italic1}
                  </em>
                  {SITE_COPY.future.studyParagraph1Middle}
                  <em className="italic">
                    {SITE_COPY.future.studyParagraph1Italic2}
                  </em>
                  {SITE_COPY.future.studyParagraph1Suffix}
                </p>
                <p>{SITE_COPY.future.studyParagraph2}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden py-28 text-center text-cream-text">
          <img
            src={FUTURE_MEDIA.corridorBg.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#030303]/70"
          />
          <div className="relative z-10 mx-auto max-w-[820px] space-y-16 px-6 font-body">
            <p className="text-[clamp(24px,2.65vw,40px)] leading-snug">
              {SITE_COPY.future.corridorLeadPrefix}
              <em className="italic">{SITE_COPY.future.corridorLeadItalic}</em>
              {SITE_COPY.future.corridorLeadSuffix}
            </p>
            <div className="space-y-4">
              <p className="text-[clamp(20px,1.98vw,30px)]">
                {SITE_COPY.future.corridorSpeaker}
              </p>
              <blockquote className="text-[clamp(26px,2.97vw,45px)] leading-snug">
                {SITE_COPY.future.corridorQuote}
              </blockquote>
            </div>
          </div>
        </div>

        <div className="mx-auto flex min-h-[60svh] max-w-[700px] flex-col items-center justify-center px-6 py-24 text-center text-green">
          <p className="font-body text-[clamp(24px,2.65vw,40px)] leading-snug">
            {SITE_COPY.future.closingPrefix}
            <em className="font-medium italic">
              {SITE_COPY.future.closingItalic}
            </em>
            {SITE_COPY.future.closingSuffix}
          </p>
        </div>
      </section>
    );
  }

  let otherOrbitCounter = 0;
  let innerOrbitCounter = 0;

  return (
    <section
      id="seccion-3"
      ref={sectionRef}
      className="relative isolate h-[100svh] w-full overflow-hidden bg-cream text-green"
    >
      {/* ══════════════════════════════════════════════════════════════════
          ACTO 1: Órbita circular aireada + texto central [01]
          ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={orbitRingRef}
        className="pointer-events-none absolute inset-0 z-10 will-change-transform"
      >
        {ORBIT_PHOTOS.map((photo) => {
          const innerIdx = innerOrbitCounter++;
          const isTarget = Boolean(photo.isZoomTarget);
          const otherIdx = isTarget ? -1 : otherOrbitCounter++;

          return (
            <div
              key={photo.id}
              ref={(el) => {
                if (isTarget) {
                  orbitTargetThumbRef.current = el;
                } else {
                  orbitOtherRefs.current[otherIdx] = el;
                }
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
              style={{
                left: `${photo.xPct}%`,
                top: `${photo.yPct}%`,
                width: `clamp(${Math.round(photo.widthVw * 6)}px, ${photo.widthVw}vw, ${Math.round(photo.widthVw * 15.12)}px)`,
              }}
            >
              <div
                ref={(el) => {
                  orbitInnerRefs.current[innerIdx] = el;
                }}
                className="w-full overflow-hidden shadow-sm will-change-transform"
                style={{ aspectRatio: photo.aspectRatio }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full select-none object-cover"
                />
              </div>
            </div>
          );
        })}

        {ORBIT_BLOBS.map((blob) => {
          const otherIdx = otherOrbitCounter++;
          return (
            <img
              key={blob.id}
              ref={(el) => {
                orbitOtherRefs.current[otherIdx] = el;
              }}
              src={blob.src}
              alt=""
              aria-hidden="true"
              className="absolute -translate-x-1/2 -translate-y-1/2 select-none will-change-transform"
              style={{
                left: `${blob.xPct}%`,
                top: `${blob.yPct}%`,
                width: `clamp(${Math.round(blob.widthVw * 5.2)}px, ${blob.widthVw}vw, ${Math.round(blob.widthVw * 15.12)}px)`,
              }}
            />
          );
        })}
      </div>

      {/* Texto central [01] — compacto para dar respiración al anillo circular */}
      <div
        ref={orbitIntroRef}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 pb-8 text-center will-change-transform"
      >
        <p className="font-display text-[clamp(14px,1.15vw,18px)] tracking-[-0.1em] text-green">
          {SITE_COPY.future.index01}
        </p>
        <h2
          className="mt-1 max-w-[780px] font-display font-normal tracking-[-0.09em] text-green"
          style={{
            fontSize: 'clamp(30px, 4.35vw, 66px)',
            lineHeight: '1.12',
          }}
        >
          {SITE_COPY.future.title}
        </h2>
        <p
          className="mt-3 max-w-[260px] font-body font-normal leading-[1.35] text-green sm:max-w-[440px]"
          style={{ fontSize: 'clamp(14px, 1.15vw, 18px)' }}
        >
          {SITE_COPY.future.introPrefix}
          <em className="italic">{SITE_COPY.future.introItalic1}</em>
          {SITE_COPY.future.introMiddle}
          <em className="italic">{SITE_COPY.future.introItalic2}</em>
          {SITE_COPY.future.introSuffix}
        </p>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          ACTO 2: Foto del salón separándose -> centro -> pantalla completa
          ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={zoomBoxRef}
        className="absolute inset-0 z-30 overflow-hidden will-change-transform"
      >
        <img
          src={FUTURE_MEDIA.zoomPhoto.src}
          alt={FUTURE_MEDIA.zoomPhoto.alt}
          loading="eager"
          decoding="async"
          className="h-full w-full select-none object-cover"
        />
        <div
          ref={zoomScrimRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#030303]/70"
        />
      </div>

      {/* Contenido 38:56: Estudiar es proyectar un futuro */}
      <div
        ref={studyContainerRef}
        className="pointer-events-none absolute inset-0 z-[35] flex flex-col items-center justify-center px-5 pb-10 pt-[104px] text-cream-text md:px-14"
      >
        <div className="mx-auto flex w-full max-w-[1260px] flex-col items-center">
          <h3
            ref={studyTitleRef}
            className="text-center font-display font-normal tracking-[-0.1em] text-cream-text"
            style={{
              fontSize: 'var(--text-roots-title)',
              lineHeight: 'var(--leading-roots-title)',
            }}
          >
            {SITE_COPY.future.studyTitlePrefix}
            <span className="relative inline-block">
              <span>{SITE_COPY.future.studyTitleHighlight}</span>
              <svg
                viewBox="0 0 238 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[6px] left-0 h-auto w-full overflow-visible"
              >
                <path
                  ref={studyUnderlineRef}
                  d="M3.25377 5.14096C3.41631 5.14096 3.57885 5.14096 34.2196 4.65335C64.8603 4.16574 125.974 3.19052 156.726 3.25701C187.477 3.3235 186.014 4.46126 184.448 5.37245C175.236 10.7315 164.161 15.6418 163.493 16.7895C163.964 17.2869 166.077 17.612 178.136 16.723C190.196 15.8339 212.139 13.721 234.746 11.5439"
                  stroke="#B63D2B"
                  strokeWidth="6.50774"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </h3>

          <div className="mt-6 grid w-full items-center gap-6 md:mt-10 md:grid-cols-[minmax(220px,360px)_1fr] md:gap-14 lg:grid-cols-[393px_1fr] lg:gap-20">
            <div
              ref={studyPhotoWrapRef}
              className="relative mx-auto w-[46vw] max-w-[210px] md:w-full md:max-w-[393px]"
            >
              <div
                className="w-full overflow-hidden shadow-lg"
                style={{ aspectRatio: '393 / 473' }}
              >
                <img
                  src={FUTURE_MEDIA.guapiSchool.src}
                  alt={FUTURE_MEDIA.guapiSchool.alt}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <img
                ref={studyBlobRef}
                src={FUTURE_MEDIA.orangeCardBlob}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-5 -right-5 w-[72px] select-none md:-bottom-7 md:-right-10 md:w-[125px]"
              />
            </div>

            <div className="max-w-[712px] space-y-5 font-body text-[clamp(17px,1.85vw,28px)] font-normal leading-[1.35] text-cream-text md:space-y-8">
              <p ref={studyP1Ref}>
                {SITE_COPY.future.studyParagraph1Prefix}
                <em className="font-medium italic">
                  {SITE_COPY.future.studyParagraph1Italic1}
                </em>
                {SITE_COPY.future.studyParagraph1Middle}
                <em className="italic">
                  {SITE_COPY.future.studyParagraph1Italic2}
                </em>
                {SITE_COPY.future.studyParagraph1Suffix}
              </p>
              <p ref={studyP2Ref}>{SITE_COPY.future.studyParagraph2}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          ACTO 3: Corredor de madera sobrepuesto + textos 38:57 y 38:58
          ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={corridorLayerRef}
        className="absolute inset-0 z-40 overflow-hidden bg-cream will-change-[opacity]"
      >
        <img
          ref={corridorImgRef}
          src={FUTURE_MEDIA.corridorBg.src}
          alt={FUTURE_MEDIA.corridorBg.alt}
          loading="eager"
          decoding="async"
          className="h-full w-full select-none object-cover will-change-transform"
        />
        <div
          ref={corridorScrimRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#030303]/70"
        />

        {/* Texto 38:57 */}
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-cream-text">
          <p
            ref={corridorLeadRef}
            className="max-w-[790px] font-body text-[clamp(24px,2.65vw,40px)] font-normal leading-[1.3]"
          >
            {SITE_COPY.future.corridorLeadPrefix}
            <em className="italic">{SITE_COPY.future.corridorLeadItalic}</em>
            {SITE_COPY.future.corridorLeadSuffix}
          </p>
        </div>

        {/* Texto 38:58 */}
        <div
          ref={corridorQuoteWrapRef}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-cream-text"
        >
          <p
            ref={corridorSpeakerRef}
            className="max-w-[640px] font-body text-[clamp(18px,1.98vw,30px)] font-normal leading-snug"
          >
            {SITE_COPY.future.corridorSpeaker}
          </p>
          <blockquote
            ref={corridorQuoteRef}
            className="mt-5 max-w-[820px] font-body text-[clamp(24px,2.97vw,45px)] font-normal leading-[1.28]"
          >
            {SITE_COPY.future.corridorQuote}
          </blockquote>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          ACTO 4: Zoom-In del rectángulo crema + texto final (sin [02])
          ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={creamBoxRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[45] bg-cream will-change-transform"
      />
      <div
        ref={closingTextRef}
        className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center px-10 text-center text-green will-change-transform md:px-6"
      >
        <p className="max-w-[620px] font-body text-[clamp(22px,2.65vw,40px)] font-normal leading-[1.3] text-green">
          {SITE_COPY.future.closingPrefix}
          <em className="font-medium italic">
            {SITE_COPY.future.closingItalic}
          </em>
          {SITE_COPY.future.closingSuffix}
        </p>
      </div>
    </section>
  );
}
