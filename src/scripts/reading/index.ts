import { initCodeCopy } from './code-copy';
import { initReadingProgress } from './progress';
import { initToc } from './toc';

let cleanupProgress: (() => void) | null = null;
let cleanupToc: (() => void) | null = null;
let initialized = false;

function teardown() {
  cleanupProgress?.();
  cleanupProgress = null;
  cleanupToc?.();
  cleanupToc = null;
}

function setup() {
  teardown();
  initCodeCopy();
  cleanupProgress = initReadingProgress();
  cleanupToc = initToc();
}

if (!initialized) {
  initialized = true;
  document.addEventListener('astro:page-load', setup);
  document.addEventListener('astro:before-swap', teardown);
}
