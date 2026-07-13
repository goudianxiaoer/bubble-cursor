import { defineComponent, onBeforeUnmount, onMounted } from "vue";
import {
  createBubbleCursor,
  type BubbleCursorInstance,
  type BubbleCursorOptions,
} from "./core";

/**
 * Vue wrapper for the bubble cursor. Renders nothing — it just mounts the
 * effect for the lifetime of the component.
 *
 * ```vue
 * <script setup>
 * import { BubbleCursor } from "@goudianxiaoer/bubble-cursor/vue";
 * </script>
 * <template><BubbleCursor color="rebeccapurple" /></template>
 * ```
 */
export const BubbleCursor = defineComponent({
  name: "BubbleCursor",
  props: {
    numMovingCircles: { type: Number, required: false },
    numScaleCircles: { type: Number, required: false },
    radius: { type: Number, required: false },
    angleStep: { type: Number, required: false },
    rotationSpeed: { type: Number, required: false },
    scaleAmplitude: { type: Number, required: false },
    trailSpeed: { type: Number, required: false },
    size: { type: Number, required: false },
    color: { type: String, required: false },
    zIndex: { type: Number, required: false },
    stopDelay: { type: Number, required: false },
    target: { type: Object as () => HTMLElement, required: false },
    hideNativeCursor: { type: Boolean, required: false, default: undefined },
  },
  setup(props) {
    let instance: BubbleCursorInstance | undefined;

    onMounted(() => {
      // Strip undefined props so core defaults apply.
      const opts: BubbleCursorOptions = {};
      for (const [key, value] of Object.entries(props)) {
        if (value !== undefined) {
          (opts as Record<string, unknown>)[key] = value;
        }
      }
      instance = createBubbleCursor(opts);
    });

    onBeforeUnmount(() => {
      instance?.destroy();
    });

    return () => null;
  },
});

export { createBubbleCursor, type BubbleCursorOptions } from "./core";
