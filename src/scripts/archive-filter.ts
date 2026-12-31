let listenersBound = false;

function applyTagFilter(root: HTMLElement, activeTag: string, updateUrl: boolean): void {
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-filter-tag]');
  buttons.forEach((btn) => {
    const tag = btn.dataset.filterTag ?? '';
    const active = tag === activeTag;
    btn.setAttribute('aria-pressed', String(active));
    btn.classList.toggle('is-active', active);
  });

  const items = root.querySelectorAll<HTMLElement>('[data-post-item]');
  let visibleCount = 0;

  items.forEach((item) => {
    const rawTags = item.dataset.tags ?? '';
    const tagList = rawTags ? rawTags.split('|') : [];
    const match = !activeTag || tagList.includes(activeTag);
    item.hidden = !match;
    if (match) visibleCount += 1;
  });

  root.querySelectorAll<HTMLElement>('[data-year-group]').forEach((group) => {
    const hasVisible = group.querySelector('[data-post-item]:not([hidden])') !== null;
    group.hidden = !hasVisible;
  });

  const emptyEl = root.querySelector<HTMLElement>('[data-archive-empty]');
  if (emptyEl) {
    emptyEl.hidden = visibleCount > 0;
  }

  const yearLinks = root.querySelectorAll<HTMLAnchorElement>('[data-year-jump]');
  yearLinks.forEach((link) => {
    const year = link.dataset.yearJump ?? '';
    const group = root.querySelector<HTMLElement>(`[data-year-group="${year}"]`);
    link.hidden = Boolean(group?.hidden);
  });

  if (updateUrl) {
    const url = new URL(window.location.href);
    if (activeTag) {
      url.searchParams.set('tag', activeTag);
    } else {
      url.searchParams.delete('tag');
    }
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  window.dispatchEvent(new Event('motion:refresh'));
}

function initArchiveFilter(): void {
  const root = document.querySelector<HTMLElement>('[data-archive-root]');
  if (!root) return;

  const url = new URL(window.location.href);
  const initialTag = url.searchParams.get('tag') ?? '';
  applyTagFilter(root, initialTag, false);

  root.querySelectorAll<HTMLButtonElement>('[data-filter-tag]').forEach((btn) => {
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => {
      const nextTag = btn.dataset.filterTag ?? '';
      applyTagFilter(root, nextTag, true);
    });
  });
}

if (!listenersBound) {
  listenersBound = true;
  document.addEventListener('astro:page-load', initArchiveFilter);
}
