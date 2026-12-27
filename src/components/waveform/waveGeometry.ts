// ART-8 — pure sine path builder. No remotion imports, so the cycle-count
// and reveal checks can run directly under node (`.review` scratch gates).

export const buildSinePath = (
  x0: number,
  x1: number,
  zeroY: number,
  ampPx: number,
  periodPx: number,
  samplesPerCycle = 24,
): string => {
  const span = x1 - x0;
  const steps = Math.max(2, Math.round((span / periodPx) * samplesPerCycle));
  let d = "";
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + (span * i) / steps;
    const y = zeroY - ampPx * Math.sin((2 * Math.PI * (x - x0)) / periodPx);
    d += `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return d.trim();
};

export const sineCycles = (x0: number, x1: number, periodPx: number): number =>
  (x1 - x0) / periodPx;
