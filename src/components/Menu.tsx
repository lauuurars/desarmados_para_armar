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
      className={`fixed inset-0 z-40 flex items-center justify-center bg-green px-6 text-cream-text ${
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
      <nav aria-label={SITE_COPY.menuNavLabel} className="w-full max-w-3xl">
        <ul className="flex flex-col items-center gap-8 text-center md:gap-10">
          {SECTIONS.map((section, index) => {
            if (!section.ready) {
              return (
                <li key={section.id} className="flex flex-col items-center gap-2">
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
                    className="cursor-not-allowed font-display text-[clamp(30px,4.5vw,58px)] leading-tight tracking-[-0.06em] text-cream-text/40"
                  >
                    {section.label}
                  </span>
                  <span className="font-body text-sm italic tracking-wide text-cream-text/55">
                    {SITE_COPY.menuComingSoon}
                  </span>
                </li>
              );
            }

            return (
              <li key={section.id}>
                <a
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={`#${section.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectSection(section.id);
                  }}
                  className="inline-block font-display text-[clamp(32px,4.8vw,64px)] leading-tight tracking-[-0.06em] text-cream-text transition-opacity duration-300 hover:opacity-75"
                >
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
