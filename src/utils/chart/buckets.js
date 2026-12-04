/**
 * Readings averaged into equal time buckets: what the chart draws for a day, week or month.
 *
 * The line is the mean of each bucket, so it stays smooth however often a sensor reports.
 * `range` keeps the lowest and highest reading of the same bucket, drawn as a faint band
 * under the line, so a short spike is still visible and nothing is dropped.
 */

/** Bucket width for a period: about 300 buckets on a day, a week and a month. */
export function bucketMsFor(mode) {
  switch (mode) {
    case "day":
      return 5 * 60 * 1000;
    case "week":
      return 30 * 60 * 1000;
    case "month":
      return 2 * 60 * 60 * 1000;
    default:
      return 0;
  }
}

/**
 * @param {Array<[number, number|null]>} points sorted by time
 * @param {number} bucketMs
 * @param {number} [gapMs] a pause longer than this between filled buckets breaks the line (null point)
 * @returns {{ line: Array<[number, number|null]>, range: Array<[number, number|null, number|null]> }}
 */
export function bucketize(points, bucketMs, gapMs = 0) {
  const line = [];
  const range = [];
  if (!bucketMs || !points.length) return { line: points.slice(), range };

  let key = null;
  let sum = 0;
  let count = 0;
  let lo = Infinity;
  let hi = -Infinity;
  let lastKey = null;

  const flush = () => {
    if (key === null || count === 0) return;
    if (lastKey !== null && gapMs && (key - lastKey) * bucketMs > gapMs) {
      line.push([(lastKey + 1) * bucketMs, null]);
      range.push([(lastKey + 1) * bucketMs, null, null]);
    }
    const x = key * bucketMs + bucketMs / 2;
    line.push([x, sum / count]);
    range.push([x, lo, hi]);
    lastKey = key;
  };

  for (const [x, y] of points) {
    if (y === null || !Number.isFinite(y)) continue;
    const k = Math.floor(x / bucketMs);
    if (k !== key) {
      flush();
      key = k;
      sum = 0;
      count = 0;
      lo = Infinity;
      hi = -Infinity;
    }
    sum += y;
    count += 1;
    if (y < lo) lo = y;
    if (y > hi) hi = y;
  }
  flush();
  return { line, range };
}
