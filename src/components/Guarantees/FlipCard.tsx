import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import gsap from 'gsap';
import type { GuaranteeCardItem } from '../../data/section6';

export interface FlipCardHandle {
  playTouchNudge: () => void;
}

interface FlipCardProps {
  card: GuaranteeCardItem;
  isMobile: boolean;
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
  interactiveReady: boolean;
  zIndex: number;
  onBringToFront: () => void;
}

export const FlipCard = forwardRef<FlipCardHandle, FlipCardProps>(
  function FlipCard(
    {
      card,
      isMobile,
      isFinePointer,
      prefersReducedMotion,
      interactiveReady,
      zIndex,
      onBringToFront,
    },
    ref
  ) {
    const outerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const frontFaceRef = useRef<HTMLDivElement>(null);
    const backFaceRef = useRef<HTMLDivElement>(null);
    const backTitleRef = useRef<HTMLSpanElement>(null);
    const backBodyRef = useRef<HTMLSpanElement>(null);

    const [isFlipped, setIsFlipped] = useState(false);
    const isAnimatingRef = useRef(false);

    const restTilt = isMobile ? card.mobileTilt : card.tilt;

    // Sincronizar inclinación de reposo al cambiar entre móvil y escritorio
    useEffect(() => {
      if (!outerRef.current) return;
      if (!isFlipped) {
        gsap.set(outerRef.current, { rotation: restTilt, scale: 1, y: 0 });
      }
    }, [restTilt, isFlipped]);

    // Meneo único de ±2° en táctil (0,8 s) cuando terminan de entrar
    useImperativeHandle(
      ref,
      () => ({
        playTouchNudge: () => {
          if (
            prefersReducedMotion ||
            isFinePointer ||
            isFlipped ||
            !outerRef.current
          ) {
            return;
          }
          const tl = gsap.timeline();
          tl.to(outerRef.current, {
            rotation: restTilt + 2,
            duration: 0.2,
            ease: 'sine.inOut',
          })
            .to(outerRef.current, {
              rotation: restTilt - 2,
              duration: 0.3,
              ease: 'sine.inOut',
            })
            .to(outerRef.current, {
              rotation: restTilt,
              duration: 0.3,
              ease: 'sine.inOut',
            });
        },
      }),
      [prefersReducedMotion, isFinePointer, isFlipped, restTilt]
    );

    const handleToggle = () => {
      if (!interactiveReady || isAnimatingRef.current) return;

      const nextFlipped = !isFlipped;
      isAnimatingRef.current = true;
      onBringToFront();
      setIsFlipped(nextFlipped);

      const outer = outerRef.current;
      const inner = innerRef.current;
      const front = frontFaceRef.current;
      const back = backFaceRef.current;
      const titleEl = backTitleRef.current;
      const bodyEl = backBodyRef.current;

      // Reduced motion: crossfade de 200 ms sin giro 3D
      if (prefersReducedMotion) {
        if (outer) {
          gsap.set(outer, {
            rotation: nextFlipped ? 0 : restTilt,
            scale: nextFlipped ? 1.04 : 1,
          });
        }
        if (front && back) {
          gsap.to(front, {
            opacity: nextFlipped ? 0 : 1,
            duration: 0.2,
            ease: 'power1.out',
          });
          gsap.to(back, {
            opacity: nextFlipped ? 1 : 0,
            duration: 0.2,
            ease: 'power1.out',
            onComplete: () => {
              isAnimatingRef.current = false;
            },
          });
        } else {
          isAnimatingRef.current = false;
        }
        return;
      }

      if (!outer || !inner) {
        isAnimatingRef.current = false;
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });

      if (nextFlipped) {
        // Preparar texto del reverso para fade + subida sutil al pasar de la mitad
        gsap.set([titleEl, bodyEl], { opacity: 0, y: 8 });

        tl.to(
          outer,
          {
            rotation: 0,
            scale: 1.04,
            y: 0,
            duration: 0.65,
            ease: 'sine.inOut',
          },
          0
        )
          .to(
            inner,
            {
              rotationY: 180,
              duration: 0.65,
              ease: 'sine.inOut',
            },
            0
          )
          .to(
            titleEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.34,
              ease: 'power2.out',
            },
            0.26
          )
          .to(
            bodyEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.34,
              ease: 'power2.out',
            },
            0.34
          );
      } else {
        tl.to(
          outer,
          {
            rotation: restTilt,
            scale: 1,
            y: 0,
            duration: 0.65,
            ease: 'sine.inOut',
          },
          0
        ).to(
          inner,
          {
            rotationY: 0,
            duration: 0.65,
            ease: 'sine.inOut',
          },
          0
        );
      }
    };

    const handlePointerEnter = () => {
      if (
        !isFinePointer ||
        prefersReducedMotion ||
        !interactiveReady ||
        isAnimatingRef.current ||
        !outerRef.current
      ) {
        return;
      }
      gsap.to(outerRef.current, {
        y: isFlipped ? -5 : -8,
        scale: isFlipped ? 1.055 : 1.035,
        rotation: isFlipped ? 0 : restTilt + 1.2,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const handlePointerLeave = () => {
      if (
        !isFinePointer ||
        prefersReducedMotion ||
        isAnimatingRef.current ||
        !outerRef.current
      ) {
        return;
      }
      gsap.to(outerRef.current, {
        y: 0,
        scale: isFlipped ? 1.04 : 1,
        rotation: isFlipped ? 0 : restTilt,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    return (
      <div
        ref={outerRef}
        className="relative will-change-transform"
        style={{
          zIndex,
          perspective: '1600px',
          transform: `rotate(${restTilt}deg)`,
          width: isMobile ? '78%' : 'clamp(220px, 22.29vw, 337px)',
          maxWidth: '337px',
          aspectRatio: '337 / 326',
        }}
      >
        <button
          type="button"
          onClick={handleToggle}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          aria-pressed={isFlipped}
          className="group block h-full w-full cursor-pointer rounded-[clamp(24px,2.31vw,35px)] bg-transparent p-0 text-center focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-green"
        >
          <div
            ref={innerRef}
            className="relative h-full w-full will-change-transform"
            style={{
              transformStyle: 'preserve-3d',
            }}
          >
            {/* CARA FRONTAL (SVG exportado de Figma, aria-hidden) */}
            <div
              ref={frontFaceRef}
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden rounded-[clamp(24px,2.31vw,35px)] shadow-md transition-shadow duration-500 ease-out group-hover:shadow-xl"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <img
                src={card.front}
                alt=""
                width={337}
                height={326}
                loading="eager"
                decoding="async"
                className="h-full w-full select-none object-cover"
              />
            </div>

            {/* CARA POSTERIOR (HTML/CSS accesible siempre en el DOM) */}
            <div
              ref={backFaceRef}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-[clamp(24px,2.31vw,35px)] px-[11%] py-[10%] shadow-lg transition-shadow duration-500 ease-out group-hover:shadow-xl"
              style={{
                backgroundColor: card.color,
                color: card.textColor,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: prefersReducedMotion ? 'none' : 'rotateY(180deg)',
                opacity: prefersReducedMotion ? (isFlipped ? 1 : 0) : 1,
              }}
            >
              <span
                ref={backTitleRef}
                className="block max-w-[222px] font-body font-bold leading-[1.18]"
                style={{
                  fontSize: 'clamp(22px, 1.98vw, 30px)',
                }}
              >
                {card.title}
              </span>
              <span
                ref={backBodyRef}
                className="mt-[clamp(12px,1.4vw,22px)] block max-w-[258px] font-body font-normal leading-[1.3]"
                style={{
                  fontSize: 'clamp(15px, 1.32vw, 20px)',
                }}
              >
                {card.body}
              </span>
            </div>
          </div>
        </button>
      </div>
    );
  }
);
