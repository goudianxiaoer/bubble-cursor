/**
 * @goudianxiaoer/bubble-cursor — framework-agnostic core.
 *
 * Renders a set of "bubble" dots that trail the cursor while it moves and
 * settle into a pulsing orbit when it stops. Pure DOM + requestAnimationFrame,
 * so it works in any framework (or none). React/Vue wrappers just call this.
 */

export interface BubbleCursorOptions {
  /** Number of dots that trail behind the cursor while moving. Default 10. */
  numMovingCircles?: number;
  /** Number of dots in the pulsing orbit shown when the cursor stops. Default 5. */
  numScaleCircles?: number;
  /** Orbit radius in px (distance of orbit dots from the cursor). Default 6. */
  radius?: number;
  /** Degrees between each orbit dot. Default 75. */
  angleStep?: number;
  /** Orbit rotation speed. Larger = faster. Default 0.8. */
  rotationSpeed?: number;
  /** How much orbit dots pulse in size (0.4 = ±40%). Default 0.4. */
  scaleAmplitude?: number;
  /** Lerp factor for the trailing dots, 0–1. Larger = snappier. Default 0.3. */
  trailSpeed?: number;
  /** Diameter of a moving dot in px. Orbit dots are half this. Default 16. */
  size?: number;
  /** Dot color (any CSS color). Default "black". */
  color?: string;
  /** z-index for the dots. Default 999. */
  zIndex?: number;
  /** Milliseconds of no movement before switching to the orbit. Default 1000. */
  stopDelay?: number;
  /** Element to render into. Default document.body. */
  target?: HTMLElement;
  /** Hide the OS cursor while active. Default true. */
  hideNativeCursor?: boolean;
}

export interface BubbleCursorInstance {
  /** Tear everything down: stop the loop, remove nodes & listeners, restore cursor. */
  destroy(): void;
}

const DEFAULTS: Required<Omit<BubbleCursorOptions, "target">> = {
  numMovingCircles: 10,
  numScaleCircles: 5,
  radius: 6,
  angleStep: 75,
  rotationSpeed: 0.8,
  scaleAmplitude: 0.4,
  trailSpeed: 0.3,
  size: 16,
  color: "black",
  zIndex: 999,
  stopDelay: 1000,
  hideNativeCursor: true,
};

const noop: BubbleCursorInstance = { destroy() {} };

export function createBubbleCursor(
  options: BubbleCursorOptions = {}
): BubbleCursorInstance {
  // SSR / non-browser guard — nothing to do without a DOM.
  if (typeof window === "undefined" || typeof document === "undefined") {
    return noop;
  }

  const opts = { ...DEFAULTS, ...options };
  const target = options.target ?? document.body;

  const makeDot = (diameter: number): HTMLDivElement => {
    const el = document.createElement("div");
    Object.assign(el.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: `${diameter}px`,
      height: `${diameter}px`,
      background: opts.color,
      borderRadius: "50%",
      pointerEvents: "none",
      zIndex: String(opts.zIndex),
    } as CSSStyleDeclaration);
    target.appendChild(el);
    return el;
  };

  // --- Elements ------------------------------------------------------------
  const movingEls: HTMLDivElement[] = [];
  for (let i = 0; i < opts.numMovingCircles; i++) {
    movingEls.push(makeDot(opts.size));
  }

  const orbitEls: HTMLDivElement[] = [];
  for (let i = 0; i < opts.numScaleCircles; i++) {
    const el = makeDot(opts.size / 2);
    el.style.display = "none"; // hidden until the cursor stops
    orbitEls.push(el);
  }

  // --- State (all closure-scoped, so multiple instances don't collide) -----
  const coords = { x: 0, y: 0 };
  const circles = Array.from({ length: opts.numMovingCircles }, () => ({
    x: 0,
    y: 0,
  }));
  const phaseOffsets = orbitEls.map(() => Math.random() * Math.PI * 2);
  const offset = opts.size / 2;

  let isMoving = false;
  let frame = 0;
  let rafId = 0;
  let stopTimer: ReturnType<typeof setTimeout> | undefined;

  // --- Animation loop ------------------------------------------------------
  const tick = () => {
    // Trailing dots: each follows the previous one toward the cursor.
    let x = coords.x;
    let y = coords.y;
    for (let i = 0; i < circles.length; i++) {
      const c = circles[i];
      c.x += (x - c.x) * opts.trailSpeed;
      c.y += (y - c.y) * opts.trailSpeed;

      const el = movingEls[i];
      el.style.left = `${c.x - offset}px`;
      el.style.top = `${c.y - offset}px`;
      el.style.transform = `scale(${1 - i * 0.05})`;
      el.style.opacity = `${1 - i * 0.1}`;

      x = c.x;
      y = c.y;
    }

    // Orbit dots: only meaningful while stopped, but cheap to keep updated.
    if (!isMoving) {
      for (let i = 0; i < orbitEls.length; i++) {
        const angleDeg = i * opts.angleStep + frame * opts.rotationSpeed;
        const angleRad = (angleDeg * Math.PI) / 180;
        const ox = coords.x + opts.radius * Math.cos(angleRad);
        const oy = coords.y + opts.radius * Math.sin(angleRad);
        const scale =
          1 + opts.scaleAmplitude * Math.sin(frame * 0.05 + phaseOffsets[i]);

        const el = orbitEls[i];
        el.style.left = `${ox}px`;
        el.style.top = `${oy}px`;
        el.style.transform = `translate(-50%, -50%) scale(${scale})`;
      }
    }

    frame++;
    rafId = requestAnimationFrame(tick);
  };

  const showOrbit = (show: boolean) => {
    for (const el of orbitEls) el.style.display = show ? "" : "none";
  };

  const onMouseStopped = () => {
    isMoving = false;
    showOrbit(true);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isMoving) {
      isMoving = true;
      showOrbit(false);
    }
    coords.x = e.clientX;
    coords.y = e.clientY;

    clearTimeout(stopTimer);
    stopTimer = setTimeout(onMouseStopped, opts.stopDelay);
  };

  // --- Native cursor -------------------------------------------------------
  const cursorHost = document.documentElement;
  const prevCursor = cursorHost.style.cursor;
  if (opts.hideNativeCursor) cursorHost.style.cursor = "none";

  // --- Wire up -------------------------------------------------------------
  window.addEventListener("mousemove", onMouseMove);
  rafId = requestAnimationFrame(tick);
  // Start in the "stopped" orbit state until the first movement.
  showOrbit(true);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      clearTimeout(stopTimer);
      window.removeEventListener("mousemove", onMouseMove);
      for (const el of movingEls) el.remove();
      for (const el of orbitEls) el.remove();
      if (opts.hideNativeCursor) cursorHost.style.cursor = prevCursor;
    },
  };
}
