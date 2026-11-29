import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Header } from './components/Header';
import { Menu } from './components/Menu';
import { Hero } from './components/Hero/Hero';
import { Roots } from './components/Roots/Roots';
import { FutureSection } from './components/Future/FutureSection';
import { SITE_COPY } from './data/copy';
import { useFinePointer } from './hooks/useFinePointer';
import { useLenis } from './hooks/useLenis';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const lenis = useLenis(prefersReducedMotion);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOnRootsDark, setIsOnRootsDark] = useState(false);
  const [isOnFutureDark, setIsOnFutureDark] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isOnDarkSection = isOnRootsDark || isOnFutureDark;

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

  // Respeta el hash inicial en la URL (ej. /#raices o /#seccion-3)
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

  // Detecta cuando el header cruza la sección 2 (fondo verde, incluyendo todo el pin)
  useEffect(() => {
    const rootsEl = document.getElementById('raices');
    const sec3El = document.getElementById('seccion-3');
    if (!rootsEl) return;

    const endEl = sec3El?.parentElement?.classList.contains('pin-spacer')
      ? sec3El.parentElement
      : (sec3El ?? rootsEl);

    const trigger = ScrollTrigger.create({
      trigger: rootsEl,
      endTrigger: endEl,
      start: 'top 72px',
      end: sec3El ? 'top 72px' : 'bottom 72px',
      onEnter: () => setIsOnRootsDark(true),
      onLeave: () => setIsOnRootsDark(false),
      onEnterBack: () => setIsOnRootsDark(true),
      onLeaveBack: () => setIsOnRootsDark(false),
    });

    return () => {
      trigger.kill();
    };
  }, [prefersReducedMotion]);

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

        <section
          id="seccion-4"
          className="flex min-h-[50svh] w-full items-center justify-center bg-cream px-6 py-24 text-green"
        >
          <p className="font-display text-2xl tracking-[-0.04em] text-green/50">
            {SITE_COPY.section4.placeholder}
          </p>
        </section>
      </main>
    </>
  );
}

export default App;
