import type Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onReducedMotionChange, prefersReducedMotion } from './env';
import { createSmoothScroll, type SmoothScrollController } from './smooth-scroll';
import { initMasks, initPathDraw, initWordReveal } from './reveal';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let smooth: SmoothScrollController | null = null;
let ctx: gsap.Context | null = null;
let heroDestroy: (() => void) | null = null;
let domCleanups: Array<() => void> = [];
let bootToken = 0;
let listenersBound = false;

export function getLenis(): Lenis | null {
  return smooth?.lenis ?? null;
}

function destroyMotion(): void {
  bootToken += 1;

  // Strict destruction order:
  // 1. Cancel WebGL RAF + dispose geometry / material / renderer + disconnect hero observers
  if (heroDestroy) {
    heroDestroy();
    heroDestroy = null;
  }

  // 2. Revert all GSAP animations and ScrollTriggers
  if (ctx) {
    ctx.revert();
    ctx = null;
  }

  // 3. Revert DOM text splits
  while (domCleanups.length > 0) {
    const fn = domCleanups.pop();
    try {
      fn?.();
    } catch {
      // ignore teardown errors on swapped DOM
    }
  }

  // 4. Remove GSAP ticker callback and destroy Lenis
  if (smooth) {
    smooth.destroy();
    smooth = null;
  }

  document.documentElement.classList.remove('motion-ready');
}

async function initMotion(): Promise<void> {
  destroyMotion();
  const token = bootToken;
  const html = document.documentElement;

  if (prefersReducedMotion()) {
    html.classList.remove('motion');
    html.classList.add('motion-done');
    return;
  }

  html.classList.add('motion');
  html.classList.remove('motion-done');

  smooth = createSmoothScroll();

  const localCtx = gsap.context(() => {});
  ctx = localCtx;

  const heroRoot = document.querySelector<HTMLElement>('[data-hero]');
  if (heroRoot) {
    const { mountHero } = await import('./hero-dissolve');
    if (token !== bootToken) return;
    const destroy = await mountHero(heroRoot, localCtx);
    if (token !== bootToken) {
      destroy();
      return;
    }
    heroDestroy = destroy;
  }

  if (token !== bootToken) return;

  // Create scroll-triggered reveals AFTER hero pinning so trigger positions include pin-spacer height.
  localCtx.add(() => {
    initMasks();
    initWordReveal(domCleanups);
    initPathDraw();
  });

  html.classList.add('motion-ready');

  const refresh = () => {
    if (token !== bootToken) return;
    ScrollTrigger.refresh();
  };

  requestAnimationFrame(() => {
    requestAnimationFrame(refresh);
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(refresh).catch(() => {});
  }
}

function bindGlobalListeners(): void {
  if (listenersBound) return;
  listenersBound = true;

  document.addEventListener('astro:page-load', () => {
    void initMotion();
  });

  document.addEventListener('astro:before-swap', () => {
    destroyMotion();
  });

  window.addEventListener('motion:lock', () => {
    smooth?.lenis.stop();
  });

  window.addEventListener('motion:unlock', () => {
    smooth?.lenis.start();
  });

  window.addEventListener('motion:refresh', () => {
    if (prefersReducedMotion()) return;
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  onReducedMotionChange(() => {
    void initMotion();
  });
}

bindGlobalListeners();
