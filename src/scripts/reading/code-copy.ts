let bound = false;

export function initCodeCopy(): void {
  if (bound) return;
  bound = true;

  document.addEventListener('click', async (event) => {
    const target = event.target as Element | null;
    const button = target?.closest<HTMLButtonElement>('[data-copy]');
    if (!button) return;

    const frame = button.closest('.code-frame');
    const pre = frame?.querySelector('pre');
    if (!pre) return;

    const clearTimer = () => {
      const existing = Number(button.dataset.copyTimer || 0);
      if (existing) window.clearTimeout(existing);
    };

    try {
      await navigator.clipboard.writeText(pre.innerText);
      button.dataset.state = 'copied';
      button.setAttribute('aria-live', 'polite');
    } catch {
      button.dataset.state = 'failed';
      button.setAttribute('aria-live', 'polite');
    }

    clearTimer();
    const timer = window.setTimeout(() => {
      delete button.dataset.state;
      delete button.dataset.copyTimer;
    }, 1600);
    button.dataset.copyTimer = String(timer);
  });
}
