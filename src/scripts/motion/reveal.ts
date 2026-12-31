import { gsap } from 'gsap';
import { splitWords } from './split-words';

export function initMasks(): void {
  const grouped = new WeakSet<Element>();
  const groups = document.querySelectorAll<HTMLElement>('[data-mask-group]');

  groups.forEach((group) => {
    const inners = group.querySelectorAll<HTMLElement>('[data-mask] .mask-inner');
    if (inners.length === 0) return;
    group.querySelectorAll('[data-mask]').forEach((el) => grouped.add(el));

    const rect = group.getBoundingClientRect();
    const inInitialViewport = rect.top < window.innerHeight * 0.95;

    if (inInitialViewport) {
      gsap.fromTo(
        inners,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.72,
          ease: 'expo.out',
          stagger: 0.06,
          delay: 0.02,
          clearProps: 'transform',
        },
      );
    } else {
      gsap.set(inners, { yPercent: 105 });
      gsap.to(inners, {
        yPercent: 0,
        duration: 0.75,
        ease: 'expo.out',
        stagger: 0.06,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: group,
          start: 'top 92%',
          once: true,
        },
      });
    }
  });

  document.querySelectorAll<HTMLElement>('[data-mask]').forEach((el) => {
    if (grouped.has(el)) return;
    const inner = el.querySelector<HTMLElement>('.mask-inner');
    if (!inner) return;

    const rect = el.getBoundingClientRect();
    const inInitialViewport = rect.top < window.innerHeight * 0.92;

    if (inInitialViewport) {
      gsap.fromTo(
        inner,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.72,
          ease: 'expo.out',
          delay: 0.02,
          clearProps: 'transform',
        },
      );
    } else {
      gsap.set(inner, { yPercent: 105 });
      gsap.to(inner, {
        yPercent: 0,
        duration: 0.85,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      });
    }
  });
}

export function initWordReveal(cleanups: Array<() => void>): void {
  document.querySelectorAll<HTMLElement>('[data-word-reveal]').forEach((el) => {
    const { words, revert } = splitWords(el);
    cleanups.push(revert);
    if (words.length === 0) return;

    gsap.fromTo(
      words,
      { opacity: 0.15 },
      {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          end: 'bottom 46%',
          scrub: true,
        },
      },
    );
  });
}

export function initPathDraw(): void {
  document.querySelectorAll<HTMLElement>('[data-draw-path]').forEach((container) => {
    const paths = container.querySelectorAll<SVGPathElement>('path');
    if (paths.length === 0) return;

    paths.forEach((path) => {
      const measure = () => {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        return len;
      };

      const initialLength = measure();
      path.style.strokeDashoffset = `${initialLength}`;

      gsap.fromTo(
        path,
        { strokeDashoffset: () => measure() },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 78%',
            end: 'bottom 42%',
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: () => {
              measure();
            },
          },
        },
      );
    });
  });
}
