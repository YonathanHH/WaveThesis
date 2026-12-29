// All times are log10(seconds). Pressures are increases in bar.
export const start = -0.8;
export const end = 7;
export function formatTime(t) {
  const s = 10 ** t;
  if (s < 60) return Number(s.toPrecision(3)) + " s";
  if (s < 3600) return (s / 60).toFixed(1) + " min";
  if (s < 86400) return (s / 3600).toFixed(1) + " h";
  return (s / 86400).toFixed(1) + " d";
}

function blend(a, b, t) {
  return a + (b - a) * t;
}

export function wellAt(model, t) {
  const p = model.points;
  let lo = 0,
    hi = p.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (p[m][0] < t) lo = m;
    else hi = m;
  }
  return blend(
    p[lo][1],
    p[hi][1],
    Math.max(0, Math.min(1, (t - p[lo][0]) / (p[hi][0] - p[lo][0]))),
  );
}

export function referenceAt(traces, id, t) {
  // B.2.4 repeats the case 5 panel. Use the other 1 m cases as proxies.
  if (id === 4)
    return (referenceAt(traces, 2, t) + referenceAt(traces, 6, t)) / 2;
  const series = traces[id],
    x = (t + 1) * 2,
    i = Math.min(15, Math.floor(x));
  return blend(series[i], series[i + 1], x - i);
}

// A visual interpolation, not a flow solver. The red trace is assigned to
// the outer radius by convention. The original grid coordinates are missing.
export function radialWeight(x, z) {
  return Math.log1p(0.65 * Math.hypot(x, z)) / Math.log1p(0.65 * Math.sqrt(32));
}
export function riseAt(well, reference, weight) {
  return blend(well, Math.min(reference, well), weight);
}
