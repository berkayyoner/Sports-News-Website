/**
 * Converts a pointer position into a CSS transform-origin percentage for an
 * element's box, so the part of the picture under the pointer stays under it
 * while the picture is zoomed.
 *
 * The result is clamped to 0..100 because a touch or drag can leave the box.
 * An empty box, or a position that is not a finite number, falls back to the
 * centre (50, 50).
 *
 * @param {number} clientX pointer x in viewport pixels
 * @param {number} clientY pointer y in viewport pixels
 * @param {{left: number, top: number, width: number, height: number}} rect
 *   the box's untransformed viewport rectangle (for example from
 *   getBoundingClientRect on an element without a transform)
 * @returns {{x: number, y: number}} percentages of the box width and height
 */
export function pointerToOriginPercent(clientX, clientY, rect) {
  const width = rect ? rect.width : 0;
  const height = rect ? rect.height : 0;
  if (!(width > 0) || !(height > 0)) {
    return { x: 50, y: 50 };
  }
  return {
    x: clampPercent(((clientX - rect.left) / width) * 100),
    y: clampPercent(((clientY - rect.top) / height) * 100),
  };
}

function clampPercent(value) {
  if (!Number.isFinite(value)) {
    return 50;
  }
  return Math.min(100, Math.max(0, value));
}
