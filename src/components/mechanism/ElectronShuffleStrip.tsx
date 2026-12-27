// ART-7 — the S7 shuffle strip: the same TOK-7 electrons, now oscillating
// back and forth in place under the AC wave. Each electron starts shuffling
// in phase when the wave front reaches it, so strip and wave read as one
// idea at one period. Pure sin motion — deterministic, no randomness.

import { useCurrentFrame } from "remotion";
import { Electron } from "./Electron";
import { WireFlow } from "./WireFlow";

export const ElectronShuffleStrip: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly y: number;
  readonly spacingPx: number;
  readonly periodFrames: number; // same drawn period as the wave
  readonly amplitudePx: number;
  readonly phaseAtX: (baseX: number) => number; // scene-local frame the front reaches x
  readonly revealXAt: (frame: number) => number; // front position per frame
}> = ({ x0, x1, y, spacingPx, periodFrames, amplitudePx, phaseAtX, revealXAt }) => {
  const f = useCurrentFrame();
  const count = Math.floor((x1 - x0) / spacingPx) + 1;
  const front = revealXAt(f);
  return (
    <>
      <WireFlow x0={x0} x1={x1} y={y} />
      {Array.from({ length: count }, (_, i) => {
        const baseX = x0 + i * spacingPx;
        const phase = phaseAtX(baseX);
        const positionAt = (frame: number): readonly [number, number] => [
          baseX + amplitudePx * Math.sin((2 * Math.PI * (frame - phase)) / periodFrames),
          y,
        ];
        return (
          <Electron
            key={i}
            positionAt={positionAt}
            opacity={Math.max(0, Math.min(1, (front - baseX) / 40))}
          />
        );
      })}
    </>
  );
};
