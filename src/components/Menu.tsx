import { useEffect, useRef, type RefObject } from 'react';
import { SECTIONS } from '../data/sections';
import { SITE_COPY } from '../data/copy';

interface MenuProps {
  isOpen: boolean;
  prefersReducedMotion: boolean;
  onClose: () => void;
  onSelectSection: (id: string) => void;
  returnFocusRef: RefObject<HTMLButtonElement>;
}

export function Menu({
  isOpen,
  prefersReducedMotion,
  onClose,
  onSelectSection,
  returnFocusRef,
}: MenuProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const frame = window.requestAnimationFrame(() => {
        firstLinkRef.current?.focus();
      });

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
          return;
        }

        if (event.key !== 'Tab' || !overlayRef.current) return;

        const focusable = Array.from(
          overlayRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        const toggleButton = returnFocusRef.current;
        const trapNodes = toggleButton
          ? [toggleButton, ...focusable]
          : focusable;

        if (trapNodes.length === 0) return;

        const first = trapNodes[0];
        const last = trapNodes[trapNodes.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (active === first || !trapNodes.includes(active as HTMLElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          active === last ||
          !trapNodes.includes(active as HTMLElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        window.cancelAnimationFrame(frame);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus();
    }
  }, [isOpen, onClose, returnFocusRef]);

  return (
    <div
      id="site-menu"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={SITE_COPY.menuNavLabel}
      aria-hidden={!isOpen}
      {...(!isOpen ? ({ inert: '' } as Record<string, unknown>) : {})}
      className={`fixed inset-0 z-40 flex flex-col items-center overflow-y-auto bg-green px-6 pb-10 pt-[112px] text-cream-text md:px-12 md:pt-[124px] ${
        prefersReducedMotion
          ? 'transition-opacity duration-150'
          : 'transition-all duration-500 ease-out'
      } ${
        isOpen
          ? 'pointer-events-auto opacity-100 translate-y-0'
          : prefersReducedMotion
            ? 'pointer-events-none opacity-0'
            : 'pointer-events-none opacity-0 -translate-y-4'
      }`}
    >
      <nav
        aria-label={SITE_COPY.menuNavLabel}
        className="my-auto w-full max-w-[min(640px,calc(100vw-48px))] md:max-w-[min(640px,calc(100vw-180px))]"
      >
        <ul className="flex flex-col divide-y divide-cream-text/15 text-center">
          {SECTIONS.map((section, index) => {
            if (!section.ready) {
              return (
                <li
                  key={section.id}
                  className="flex flex-col items-center gap-1.5 py-3 md:py-3.5"
                >
                  <span
                    role="link"
                    tabIndex={0}
                    aria-disabled="true"
                    onClick={(event) => event.preventDefault()}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                      }
                    }}
                    className="inline-flex cursor-not-allowed items-baseline justify-center gap-3 font-display text-[clamp(20px,2.15vw,32px)] leading-[1.25] tracking-[-0.06em] text-cream-text/40"
                  >
                    {section.marker && (
                      <span className="text-[0.55em] tracking-[-0.04em] text-cream-text/40">
                        {section.marker}
                      </span>
                    )}
                    <span>{section.label}</span>
                  </span>
                  <span className="font-body text-xs italic tracking-wide text-cream-text/55">
                    {SITE_COPY.menuComingSoon}
                  </span>
                </li>
              );
            }

            return (
              <li key={section.id} className="py-3 md:py-3.5">
                <a
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={`#${section.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectSection(section.id);
                  }}
                  className="inline-flex items-baseline justify-center gap-3 font-display text-[clamp(20px,2.15vw,32px)] leading-[1.25] tracking-[-0.06em] text-cream-text transition-opacity duration-300 hover:opacity-70"
                >
                  {section.marker && (
                    <span className="text-[0.55em] tracking-[-0.04em] text-cream-text/65">
                      {section.marker}
                    </span>
                  )}
                  <span>{section.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
