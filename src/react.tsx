"use client";

import { useEffect } from "react";
import { createBubbleCursor, type BubbleCursorOptions } from "./core";

export type BubbleCursorProps = BubbleCursorOptions;

/**
 * React wrapper for the bubble cursor. Renders nothing — it just mounts the
 * effect for the lifetime of the component.
 *
 * ```tsx
 * import { BubbleCursor } from "@goudianxiaoer/bubble-cursor/react";
 * <BubbleCursor color="rebeccapurple" />
 * ```
 */
export function BubbleCursor(props: BubbleCursorProps = {}): null {
  const {
    numMovingCircles,
    numScaleCircles,
    radius,
    angleStep,
    rotationSpeed,
    scaleAmplitude,
    trailSpeed,
    size,
    color,
    zIndex,
    stopDelay,
    target,
    hideNativeCursor,
  } = props;

  useEffect(() => {
    const instance = createBubbleCursor(props);
    return () => instance.destroy();
    // Re-create when any option changes. `target` is compared by reference.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    numMovingCircles,
    numScaleCircles,
    radius,
    angleStep,
    rotationSpeed,
    scaleAmplitude,
    trailSpeed,
    size,
    color,
    zIndex,
    stopDelay,
    target,
    hideNativeCursor,
  ]);

  return null;
}

export { createBubbleCursor, type BubbleCursorOptions } from "./core";
