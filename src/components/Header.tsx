import type { RefObject } from 'react';
import { Menu as MenuIcon, X } from 'lucide-react';
import starLogo from '../assets/svg/star-logo.svg';
import { SITE_COPY } from '../data/copy';

interface HeaderProps {
  isMenuOpen: boolean;
  isOnDarkSection: boolean;
  onToggleMenu: () => void;
  onNavigateHome: () => void;
  menuButtonRef: RefObject<HTMLButtonElement>;
}

export function Header({
  isMenuOpen,
  isOnDarkSection,
  onToggleMenu,
  onNavigateHome,
  menuButtonRef,
}: HeaderProps) {
  const useLightControls = isMenuOpen || isOnDarkSection;

  return (
    <header className="fixed inset-x-0 top-0 z-50 pointer-events-none">
      <a
        href="#inicio"
        className="visually-hidden pointer-events-auto fixed left-4 top-4 z-[60] rounded-full bg-green px-4 py-2 text-sm text-cream-text shadow-md"
      >
        {SITE_COPY.skipToContent}
      </a>

      <div className="relative mx-auto flex h-[110px] w-full max-w-[1512px] items-start justify-center px-5 pt-7 md:px-[50px] md:pt-[44px]">
        <a
          href="#inicio"
          onClick={(event) => {
            event.preventDefault();
            onNavigateHome();
          }}
          aria-label={SITE_COPY.homeAriaLabel}
          className="pointer-events-auto inline-flex h-[52px] w-[52px] items-center justify-center rounded-full transition-transform duration-300 hover:scale-105"
        >
          <img
            src={starLogo}
            alt=""
            width={52}
            height={52}
            aria-hidden="true"
            className="h-[52px] w-[52px] select-none"
          />
        </a>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          aria-label={
            isMenuOpen ? SITE_COPY.menuCloseLabel : SITE_COPY.menuOpenLabel
          }
          className={`pointer-events-auto absolute right-5 top-7 flex h-[54px] w-[54px] items-center justify-center rounded-full border transition-colors duration-300 md:right-[50px] md:top-[44px] ${
            useLightControls
              ? 'border-cream-text/45 bg-green/35 text-cream-text hover:border-cream-text hover:bg-green/60'
              : 'border-accent/40 bg-cream/60 text-accent hover:border-accent hover:bg-cream/90'
          }`}
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <MenuIcon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
