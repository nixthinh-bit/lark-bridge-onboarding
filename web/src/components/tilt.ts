import type { PointerEvent } from "react";

// The library page's 3D hover: the element leans toward the pointer. The angles
// land in CSS variables that the .tilt class reads, so React never re-renders.
export function tilt(max = 8) {
  return {
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      e.currentTarget.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
      e.currentTarget.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    },
    onPointerLeave(e: PointerEvent<HTMLElement>) {
      e.currentTarget.style.removeProperty("--rx");
      e.currentTarget.style.removeProperty("--ry");
    },
  };
}
