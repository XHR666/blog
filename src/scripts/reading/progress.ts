export function initReadingProgress(): () => void {
  const bar = document.querySelector<HTMLElement>('[data-reading-progress]');
  const article = document.querySelector<HTMLElement>('article[data-pagefind-body]');
  if (!bar || !article) return () => {};

  let rafId: number | null = null;

  const update = () => {
    rafId = null;
    const rect = article.getBoundingClientRect();
    const total = Math.max(1, article.offsetHeight - window.innerHeight * 0.65);
    const passed = -rect.top;
    const progress = Math.max(0, Math.min(1, passed / total));
    bar.style.transform = `scaleX(${progress})`;
  };

  const schedule = () => {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();

  return () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
  };
}
