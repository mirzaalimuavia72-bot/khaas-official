import { animate, inView, scroll, stagger } from "motion";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_UI: [number, number, number, number] = [0.25, 1, 0.5, 1];

let routeCleanups: Array<() => void> = [];
let globalInitialized = false;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function qAll(root: ParentNode, selector: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(selector));
}

function qOne(root: ParentNode, selector: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(selector);
}

function clearStylesAfter(
  controls: { finished: Promise<unknown> },
  els: HTMLElement[]
): void {
  controls.finished
    .then(() => {
      for (const el of els) {
        el.style.willChange = "";
        el.style.transform = "";
      }
    })
    .catch(() => {
      // Cancelled on route change
    });
}

function hideEls(els: HTMLElement[], y = 18): void {
  for (const el of els) {
    el.style.opacity = "0";
    el.style.transform = `translate3d(0, ${y}px, 0)`;
    el.style.willChange = "transform, opacity";
  }
}

function animateEls(
  els: HTMLElement[],
  opts: { y?: number; duration?: number; staggerStep?: number; startDelay?: number } = {}
): void {
  if (!els.length) return;
  const { y = 18, duration = 0.56, staggerStep = 0.055, startDelay = 0 } = opts;
  const controls = animate(
    els,
    { opacity: [0, 1], y: [y, 0] },
    {
      duration,
      delay: els.length > 1 ? stagger(staggerStep, { startDelay }) : startDelay,
      ease: EASE_OUT,
    }
  );
  clearStylesAfter(controls, els);
}

function revealOnScroll(
  triggerEl: Element | null,
  targets: HTMLElement[],
  opts: { y?: number; duration?: number; staggerStep?: number; startDelay?: number } = {}
): void {
  if (!triggerEl || !targets.length || prefersReducedMotion()) return;
  const { y = 20 } = opts;
  hideEls(targets, y);

  let done = false;
  const stop = inView(
    triggerEl,
    () => {
      if (done) return;
      done = true;
      animateEls(targets, opts);
    },
    { margin: "0px 0px -36px 0px" as never, amount: "some" }
  );
  routeCleanups.push(stop);
}

export function resetRouteMotion(): void {
  for (const stop of routeCleanups) {
    try {
      stop();
    } catch {
      // Already cleaned up
    }
  }
  routeCleanups = [];
}

export function initGlobalMotion(): void {
  if (globalInitialized || prefersReducedMotion()) return;
  globalInitialized = true;

  const progress = document.getElementById("scroll-progress");
  if (progress) {
    scroll(animate(progress, { scaleX: [0, 1] }, { ease: "linear" }));
  }

  const headerItems = qAll(document, "#site-header .nav-links a, #site-header .header-actions > button");
  if (headerItems.length) {
    hideEls(headerItems, -8);
    animateEls(headerItems, { y: -8, duration: 0.42, staggerStep: 0.04, startDelay: 0.04 });
  }
}

export function choreographRoute(page: HTMLElement, routeKey: string): void {
  resetRouteMotion();
  if (prefersReducedMotion()) return;

  animate(page, { opacity: [0, 1] }, { duration: 0.24, ease: EASE_UI });

  if (routeKey === "home") {
    const heroCopy = qAll(page, ".hero-copy > *");
    const heroVisual = qOne(page, ".hero-visual");
    if (heroCopy.length) {
      hideEls(heroCopy, 18);
      animateEls(heroCopy, { y: 18, duration: 0.56, staggerStep: 0.06, startDelay: 0.04 });
    }
    if (heroVisual) {
      hideEls([heroVisual], 18);
      animateEls([heroVisual], { y: 18, duration: 0.68, startDelay: 0.14 });
      const img = qOne(heroVisual, "img");
      if (img) {
        const stop = scroll(
          animate(img, { y: ["-2.5%", "2.5%"], scale: [1.06, 1.06] }, { ease: "linear" }),
          { target: heroVisual, offset: ["start end", "end start"] }
        );
        routeCleanups.push(stop);
      }
    }

    const stats = qAll(page, ".stats-strip .stat-cell");
    revealOnScroll(qOne(page, ".stats-strip"), stats, { y: 14, duration: 0.48, staggerStep: 0.05 });

    const videoCards = qAll(page, ".video-grid .video-card");
    revealOnScroll(qOne(page, ".video-grid"), videoCards, { y: 20, duration: 0.52, staggerStep: 0.05 });

    const linkRows = qAll(page, ".link-list .link-row");
    revealOnScroll(qOne(page, ".link-list"), linkRows, { y: 14, duration: 0.46, staggerStep: 0.045 });

    const communityGrid = qOne(page, ".community-split");
    if (communityGrid) {
      revealOnScroll(communityGrid, qAll(communityGrid, ":scope > *"), {
        y: 20,
        duration: 0.56,
        staggerStep: 0.08,
      });
    }
  } else {
    const headItems = qAll(page, ".page-head > *");
    if (headItems.length) {
      hideEls(headItems, 14);
      animateEls(headItems, { y: 14, duration: 0.48, staggerStep: 0.05, startDelay: 0.04 });
    }

    const cards = qAll(page, ".video-card, .link-row, .post-card, .about-card");
    if (cards.length) {
      const visibleBatch = cards.slice(0, 9);
      hideEls(visibleBatch, 18);
      animateEls(visibleBatch, { y: 18, duration: 0.48, staggerStep: 0.045, startDelay: 0.1 });
    }
  }
}

export function animateFilterGrid(container: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const cards = qAll(container, ".video-card");
  if (!cards.length) return;
  hideEls(cards, 14);
  animateEls(cards, { y: 14, duration: 0.36, staggerStep: 0.035 });
}

export function animateModalOpen(backdrop: HTMLElement, dialog: HTMLElement): void {
  if (prefersReducedMotion()) return;
  animate(backdrop, { opacity: [0, 1] }, { duration: 0.18, ease: EASE_UI });
  const c = animate(
    dialog,
    { opacity: [0, 1], y: [14, 0], scale: [0.985, 1] },
    { duration: 0.24, ease: EASE_OUT }
  );
  clearStylesAfter(c, [dialog]);
}

export function animateModalClose(
  backdrop: HTMLElement,
  dialog: HTMLElement,
  onDone: () => void
): void {
  if (prefersReducedMotion()) {
    onDone();
    return;
  }
  animate(backdrop, { opacity: [1, 0] }, { duration: 0.16, ease: EASE_UI });
  const c = animate(
    dialog,
    { opacity: [1, 0], y: [0, 10], scale: [1, 0.99] },
    { duration: 0.16, ease: EASE_UI }
  );
  c.finished
    .then(() => {
      backdrop.style.opacity = "";
      dialog.style.opacity = "";
      dialog.style.transform = "";
      onDone();
    })
    .catch(() => onDone());
}

export function animateSheetOpen(sheet: HTMLElement): void {
  if (prefersReducedMotion()) return;
  animate(sheet, { opacity: [0, 1] }, { duration: 0.2, ease: EASE_UI });
  const links = qAll(sheet, ".sheet-links a");
  if (links.length) {
    hideEls(links, 14);
    animateEls(links, { y: 14, duration: 0.38, staggerStep: 0.045, startDelay: 0.04 });
  }
}

export function animateSheetClose(sheet: HTMLElement, onDone: () => void): void {
  if (prefersReducedMotion()) {
    onDone();
    return;
  }
  const c = animate(sheet, { opacity: [1, 0] }, { duration: 0.16, ease: EASE_UI });
  c.finished
    .then(() => {
      sheet.style.opacity = "";
      onDone();
    })
    .catch(() => onDone());
}
