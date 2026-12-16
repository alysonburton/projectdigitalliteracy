// Covers parts of an image for real. This works on the raw pixels (four numbers
// per pixel: red, green, blue, alpha), not on a shape drawn on top. It always
// returns a brand-new copy, so the original pixels are never changed, and the
// covered pixels in the copy are gone, not just hidden.

export const COVER = Object.freeze([20, 20, 20, 255]);

// A region is { x, y, w, h } in whole pixels and has to sit fully inside the image.
// A region that doesn't fit is a bug somewhere upstream, so it stops everything
// instead of being quietly trimmed.
export function checkRegion(region, width, height) {
  const { x, y, w, h } = region ?? {};
  const whole = [x, y, w, h].every(Number.isInteger);
  if (!whole || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height) {
    throw new RangeError(`Region ${JSON.stringify(region)} doesn't fit inside a ${width}x${height} image`);
  }
}

// Grows a box by a few pixels on each side so letter edges don't peek out,
// without going past the edge of the image.
export function pad(box, by, width, height) {
  const x = Math.max(0, box.x - by);
  const y = Math.max(0, box.y - by);
  return {
    ...box,
    x,
    y,
    w: Math.min(width, box.x + box.w + by) - x,
    h: Math.min(height, box.y + box.h + by) - y,
  };
}

export function redactPixels(image, regions, fill = COVER) {
  const { width, height, data } = image;
  if (!Number.isInteger(width) || !Number.isInteger(height) || data?.length !== width * height * 4) {
    throw new TypeError("Expected { width, height, data } with four values per pixel");
  }
  for (const region of regions) checkRegion(region, width, height);

  const out = new Uint8ClampedArray(data); // a copy; the original stays as it was
  for (const { x, y, w, h } of regions) {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        const i = (row * width + col) * 4;
        out[i] = fill[0];
        out[i + 1] = fill[1];
        out[i + 2] = fill[2];
        out[i + 3] = fill[3];
      }
    }
  }
  return { width, height, data: out };
}
