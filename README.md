# @goudianxiaoer/bubble-cursor

A playful **bubble cursor**: a cluster of dots that trails your mouse while it
moves and settles into a gently pulsing orbit when it stops.

Works in **React**, **Vue**, or **vanilla JS** — the animation is pure DOM +
`requestAnimationFrame`, with paper-thin framework wrappers. No CSS to import,
no Tailwind required, SSR-safe.

## Install

```bash
npm install @goudianxiaoer/bubble-cursor
# or: pnpm add @goudianxiaoer/bubble-cursor / yarn add @goudianxiaoer/bubble-cursor
```

## Usage

### React

```tsx
import { BubbleCursor } from "@goudianxiaoer/bubble-cursor/react";

export default function App() {
  return (
    <>
      <BubbleCursor color="rebeccapurple" />
      {/* the rest of your app */}
    </>
  );
}
```

Mount it once, high in your tree (e.g. your root layout). It renders nothing and
cleans up automatically on unmount.

### Vue

```vue
<script setup>
import { BubbleCursor } from "@goudianxiaoer/bubble-cursor/vue";
</script>

<template>
  <BubbleCursor color="rebeccapurple" />
  <!-- the rest of your app -->
</template>
```

### Vanilla JS

```ts
import { createBubbleCursor } from "@goudianxiaoer/bubble-cursor";

const cursor = createBubbleCursor({ color: "rebeccapurple" });
// later, to remove it:
cursor.destroy();
```

## Options

Every option is optional. Pass them as props (React/Vue) or as the options object
(vanilla).

| Option             | Type          | Default         | Description                                              |
| ------------------ | ------------- | --------------- | -------------------------------------------------------- |
| `numMovingCircles` | `number`      | `10`            | Dots that trail the cursor while moving.                 |
| `numScaleCircles`  | `number`      | `5`             | Dots in the pulsing orbit shown when the cursor stops.   |
| `radius`           | `number`      | `6`             | Orbit radius in px.                                      |
| `angleStep`        | `number`      | `75`            | Degrees between each orbit dot.                          |
| `rotationSpeed`    | `number`      | `0.8`           | Orbit rotation speed (larger = faster).                  |
| `scaleAmplitude`   | `number`      | `0.4`           | How much orbit dots pulse (0.4 = ±40%).                  |
| `trailSpeed`       | `number`      | `0.3`           | Trail follow speed, 0–1 (larger = snappier).             |
| `size`             | `number`      | `16`            | Diameter of a moving dot in px (orbit dots are half).    |
| `color`            | `string`      | `"black"`       | Any CSS color.                                           |
| `zIndex`           | `number`      | `999`           | z-index of the dots.                                     |
| `stopDelay`        | `number`      | `1000`          | Ms of stillness before switching to the orbit.           |
| `target`           | `HTMLElement` | `document.body` | Element to render the dots into.                         |
| `hideNativeCursor` | `boolean`     | `true`          | Hide the OS cursor while active.                         |

## License

MIT © goudianxiaoer
