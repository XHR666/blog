import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export interface SmoothScrollController {
  lenis: Lenis;
  destroy: () => void;
}

/**
 * Integrates Lenis damped smooth scroll with GSAP ScrollTrigger using the
 * single shared GSAP ticker (never spawns a standalone RAF loop for Lenis).
 */
export function createSmoothScroll(): SmoothScrollController {
  const lenis = new Lenis({
    lerp: 0.09,
    autoRaf: false,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
