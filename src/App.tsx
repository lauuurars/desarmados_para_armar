import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Header } from './components/Header';
import { Menu } from './components/Menu';
import { Hero } from './components/Hero/Hero';
import { Roots } from './components/Roots/Roots';
import { FutureSection } from './components/Future/FutureSection';
import { HeritageSection } from './components/Heritage/HeritageSection';
import { TerritorySection } from './components/Territory/TerritorySection';
import { GuaranteesSection } from './components/Guarantees/GuaranteesSection';
import { VisualDividerSection } from './components/Divider/VisualDividerSection';
import { SupportFooter } from './components/Support/SupportFooter';
import { SiteFooter } from './components/Footer/SiteFooter';
import { useFinePointer } from './hooks/useFinePointer';
import { useLenis } from './hooks/useLenis';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const lenis = useLenis(prefersReducedMotion);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOnGreenSection, setIsOnGreenSection] = useState(false);
  const [isOnFutureDark, setIsOnFutureDark] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isOnDarkSection = isOnGreenSection || isOnFutureDark;

  // Bloquea el scroll de Lenis mientras el menú está abierto
  useEffect(() => {
    if (!lenis) return;
    if (isMenuOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isMenuOpen, lenis]);

  const resolveScrollTarget = (id: string): HTMLElement | null => {
    const el = document.getElementById(id);
    if (!el) return null;
    if (el.parentElement?.classList.contains('pin-spacer')) {
      return el.parentElement;
    }
    return el;
  };

  // Respeta el hash inicial en la URL (ej. /#raices, /#herencia, /#territorio)
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    const target = resolveScrollTarget(hash);
    if (!target) return;
    const timer = window.setTimeout(() => {
      if (lenis && !prefersReducedMotion) {
        lenis.scrollTo(target, { immediate: true });
      } else {
        target.scrollIntoView({ behavior: 'auto' });
      }
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [lenis, prefersReducedMotion]);

  // Detecta de forma exacta si el botón de menú (y = 72 px) está sobre una sección oscura (#raices, #territorio, #apoyo o #footer-final)
  useEffect(() => {
    const HEADER_PROBE_Y = 72;
    const GREEN_IDS = ['raices', 'territorio', 'apoyo', 'footer-final'];

    const checkHeaderSurface = () => {
      let overGreen = false;
      for (const id of GREEN_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        // Usamos el pin-spacer si existe para cubrir el 100 % del recorrido pinned
        const boxEl = el.parentElement?.classList.contains('pin-spacer')
          ? el.parentElement
          : el;
        const rect = boxEl.getBoundingClientRect();
        if (rect.top <= HEADER_PROBE_Y && rect.bottom > HEADER_PROBE_Y) {
          overGreen = true;
          break;
        }
      }
      setIsOnGreenSection((prev) => (prev === overGreen ? prev : overGreen));
    };

    checkHeaderSurface();
    window.addEventListener('scroll', checkHeaderSurface, { passive: true });
    window.addEventListener('resize', checkHeaderSurface, { passive: true });
    if (lenis) {
      lenis.on('scroll', checkHeaderSurface);
    }

    return () => {
      window.removeEventListener('scroll', checkHeaderSurface);
      window.removeEventListener('resize', checkHeaderSurface);
      if (lenis) {
        lenis.off('scroll', checkHeaderSurface);
      }
    };
  }, [lenis, prefersReducedMotion]);

  const scrollToSection = useCallback(
    (id: string) => {
      setIsMenuOpen(false);
      const target = resolveScrollTarget(id);
      if (!target) return;

      if (lenis && !prefersReducedMotion) {
        lenis.start();
        lenis.scrollTo(target, { duration: 1.4 });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [lenis, prefersReducedMotion]
  );

  const handleNavigateHome = useCallback(() => {
    scrollToSection('inicio');
  }, [scrollToSection]);

  return (
    <>
      <Header
        isMenuOpen={isMenuOpen}
        isOnDarkSection={isOnDarkSection}
        onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
        onNavigateHome={handleNavigateHome}
        menuButtonRef={menuButtonRef}
      />

      <Menu
        isOpen={isMenuOpen}
        prefersReducedMotion={prefersReducedMotion}
        onClose={() => setIsMenuOpen(false)}
        onSelectSection={scrollToSection}
        returnFocusRef={menuButtonRef}
      />

      <main {...(isMenuOpen ? ({ inert: '' } as Record<string, unknown>) : {})}>
        <Hero
          isFinePointer={isFinePointer}
          prefersReducedMotion={prefersReducedMotion}
        />

        <Roots
          isFinePointer={isFinePointer}
          prefersReducedMotion={prefersReducedMotion}
        />

        <FutureSection
          prefersReducedMotion={prefersReducedMotion}
          onDarkOverlayChange={setIsOnFutureDark}
        />

        <HeritageSection prefersReducedMotion={prefersReducedMotion} />

        <TerritorySection prefersReducedMotion={prefersReducedMotion} />

        <GuaranteesSection
          isFinePointer={isFinePointer}
          prefersReducedMotion={prefersReducedMotion}
        />

        <VisualDividerSection prefersReducedMotion={prefersReducedMotion} />

        <SupportFooter
          isFinePointer={isFinePointer}
          prefersReducedMotion={prefersReducedMotion}
        />
      </main>

      <SiteFooter
        prefersReducedMotion={prefersReducedMotion}
        isInert={isMenuOpen}
      />
    </>
  );
}

export default App;
