import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_FRAGMENT_SHADER, HERO_VERTEX_SHADER } from './hero-shader';

const FEATHER = 0.12;

function canUseWebGL(): boolean {
  try {
    const test = document.createElement('canvas');
    const gl = test.getContext('webgl2') || test.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function readCoverColor(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--cover').trim();
  if (value) return value;
  return document.documentElement.dataset.theme === 'dark' ? '#e7e2d8' : '#1b1a17';
}

/**
 * Dynamically imports Three.js only on the home page hero and mounts a full-bleed
 * fBm ink-dissolve cover driven by GSAP ScrollTrigger. Falls back cleanly to a CSS
 * opacity + clip-path transition if WebGL or shader compilation fails.
 */
export async function mountHero(
  root: HTMLElement,
  gsapCtx: gsap.Context,
): Promise<() => void> {
  const inkLayer = root.querySelector<HTMLElement>('.hero-ink');
  const coverLayer = root.querySelector<HTMLElement>('.hero-cover');
  const canvasHost = root.querySelector<HTMLElement>('.hero-canvas-host');

  let disposed = false;
  let rafId: number | null = null;
  let resizeTimer: number | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let intersectionObserver: IntersectionObserver | null = null;
  let mutationObserver: MutationObserver | null = null;
  let onThemeChange: (() => void) | null = null;
  let onVisibilityChange: (() => void) | null = null;

  let webglCleanup: (() => void) | null = null;

  const state = { p: 0 };

  // Install scroll-linked timeline with a CSS fallback until WebGL takes over.
  const bindFallbackTimeline = () => {
    if (disposed) return;
    root.classList.remove('hero--webgl');
    gsapCtx.add(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      if (inkLayer) {
        tl.fromTo(
          inkLayer,
          { opacity: 1, clipPath: 'inset(0 0 0% 0)' },
          { opacity: 0, clipPath: 'inset(0 0 100% 0)', ease: 'none', duration: 1 },
          0,
        );
      }
      if (coverLayer) {
        tl.fromTo(
          coverLayer,
          { yPercent: 0, opacity: 1 },
          { yPercent: -12, opacity: 0, ease: 'power2.in', duration: 0.45 },
          0,
        );
      }
    });
  };

  try {
    // Bail out before dynamically importing Three.js when WebGL is unavailable:
    // avoids downloading the 3D bundle and prevents noisy WebGL context errors.
    if (!canUseWebGL()) {
      bindFallbackTimeline();
      return () => {
        disposed = true;
      };
    }

    const THREE = await import('three');
    if (disposed || !canvasHost) {
      return () => {
        disposed = true;
      };
    }

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvasHost.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    let shaderError: string | null = null;
    renderer.debug.onShaderError = (_gl, _program, vs, fs) => {
      const gl = renderer.getContext();
      shaderError = `VS: ${gl.getShaderInfoLog(vs) ?? ''}\nFS: ${gl.getShaderInfoLog(fs) ?? ''}`;
    };

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const resolutionVec = new THREE.Vector2(1, 1);
    const inkColor = new THREE.Color(readCoverColor());

    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uResolution: { value: resolutionVec },
      uFeather: { value: FEATHER },
      uInk: { value: inkColor },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: HERO_VERTEX_SHADER,
      fragmentShader: HERO_FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const syncSize = () => {
      const width = Math.max(1, root.clientWidth);
      const height = Math.max(1, root.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.getDrawingBufferSize(resolutionVec);
    };

    const renderFrame = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    syncSize();
    renderer.compile(scene, camera);
    renderFrame();

    if (shaderError) {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      throw new Error(shaderError);
    }

    // First frame rendered cleanly at uProgress = 0 (100% opaque): hide CSS ink slab.
    root.classList.add('hero--webgl');

    let inView = true;
    let docVisible = document.visibilityState === 'visible';
    let lastTime = performance.now();

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const loop = (now: number) => {
      if (disposed || !inView || !docVisible || state.p >= 0.999) {
        rafId = null;
        return;
      }
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      uniforms.uTime.value += dt;
      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (disposed) return;
      const shouldRun = inView && docVisible && state.p < 0.999;
      if (shouldRun && rafId === null) {
        canvas.style.visibility = 'visible';
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (!shouldRun) {
        stopLoop();
        if (state.p >= 0.999) {
          canvas.style.visibility = 'hidden';
        }
      }
    };

    const updateTheme = () => {
      inkColor.set(readCoverColor());
      renderFrame();
    };

    onThemeChange = updateTheme;
    window.addEventListener('themechange', onThemeChange);

    mutationObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          updateTheme();
          break;
        }
      }
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    onVisibilityChange = () => {
      docVisible = document.visibilityState === 'visible';
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncLoop();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(root);

    resizeObserver = new ResizeObserver(() => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        if (disposed) return;
        syncSize();
        renderFrame();
        ScrollTrigger.refresh();
      }, 150);
    });
    resizeObserver.observe(root);

    webglCleanup = () => {
      stopLoop();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };

    gsapCtx.add(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      tl.to(
        state,
        {
          p: 1,
          ease: 'none',
          duration: 1,
          onUpdate: () => {
            uniforms.uProgress.value = state.p;
            if (state.p >= 0.999) {
              canvas.style.visibility = 'hidden';
              stopLoop();
            } else {
              canvas.style.visibility = 'visible';
              renderFrame();
              syncLoop();
            }
          },
        },
        0,
      );
      if (coverLayer) {
        tl.fromTo(
          coverLayer,
          { yPercent: 0, opacity: 1 },
          { yPercent: -12, opacity: 0, ease: 'power2.in', duration: 0.45 },
          0,
        );
      }
    });

    syncLoop();
  } catch {
    // WebGL unavailable or shader compilation failed -> smooth CSS fallback.
    bindFallbackTimeline();
  }

  return () => {
    disposed = true;
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    // Strict destruction order:
    // 1. Cancel RAF & dispose WebGL geometry / material / renderer
    webglCleanup?.();
    webglCleanup = null;
    // 2. Remove event listeners
    if (onThemeChange) {
      window.removeEventListener('themechange', onThemeChange);
      onThemeChange = null;
    }
    if (onVisibilityChange) {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      onVisibilityChange = null;
    }
    // 3. Disconnect observers
    resizeObserver?.disconnect();
    resizeObserver = null;
    intersectionObserver?.disconnect();
    intersectionObserver = null;
    mutationObserver?.disconnect();
    mutationObserver = null;
    root.classList.remove('hero--webgl');
  };
}
