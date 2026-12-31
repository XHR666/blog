import { getLenis } from '@/scripts/motion/index';

export function initToc(): () => void {
  const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]')];
  if (tocLinks.length === 0) return () => {};

  const idSet = new Set(
    tocLinks.map((link) => decodeURIComponent((link.getAttribute('href') ?? '').slice(1))).filter(Boolean),
  );
  const headings = [...idSet]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));

  const setActive = (activeId: string | null) => {
    tocLinks.forEach((link) => {
      const target = decodeURIComponent((link.getAttribute('href') ?? '').slice(1));
      const active = target === activeId;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if (headings.length > 0) {
    setActive(headings[0].id);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length > 0) {
        setActive((visible[0].target as HTMLElement).id);
      }
    },
    {
      rootMargin: '0px 0px -70% 0px',
      threshold: 0,
    },
  );

  headings.forEach((heading) => observer.observe(heading));

  const mobileTrigger = document.querySelector<HTMLButtonElement>('[data-toc-open]');
  const mobileDialog = document.querySelector<HTMLDialogElement>('#toc-dialog');
  const mobileClose = mobileDialog?.querySelector<HTMLButtonElement>('[data-toc-close]');

  const onOpen = () => {
    if (!mobileDialog) return;
    if (!mobileDialog.open) mobileDialog.showModal();
    window.dispatchEvent(new Event('motion:lock'));
  };

  const onClose = () => {
    mobileDialog?.close();
  };

  const onDialogCloseEvent = () => {
    window.dispatchEvent(new Event('motion:unlock'));
  };

  const onDialogBackdrop = (event: MouseEvent) => {
    if (event.target === mobileDialog) mobileDialog?.close();
  };

  mobileTrigger?.addEventListener('click', onOpen);
  mobileClose?.addEventListener('click', onClose);
  mobileDialog?.addEventListener('close', onDialogCloseEvent);
  mobileDialog?.addEventListener('click', onDialogBackdrop);

  const linkCleanups: Array<() => void> = [];
  tocLinks.forEach((link) => {
    const onClick = (event: MouseEvent) => {
      const href = link.getAttribute('href') ?? '';
      if (!href.startsWith('#')) return;
      const targetId = decodeURIComponent(href.slice(1));
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      if (mobileDialog?.open) {
        mobileDialog.close();
      }
      setActive(targetId);

      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80 });
      } else {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        window.scrollBy(0, -80);
      }
      history.replaceState(null, '', href);
    };
    link.addEventListener('click', onClick);
    linkCleanups.push(() => link.removeEventListener('click', onClick));
  });

  return () => {
    observer.disconnect();
    mobileTrigger?.removeEventListener('click', onOpen);
    mobileClose?.removeEventListener('click', onClose);
    mobileDialog?.removeEventListener('close', onDialogCloseEvent);
    mobileDialog?.removeEventListener('click', onDialogBackdrop);
    linkCleanups.forEach((fn) => fn());
  };
}
