// ART-3 — photon streak with its scripted outcome (S3). One beam enters from
// upper-left, travels to a target node, then reflects (mirror-angle skid +
// white spark), transmits (dim through-and-out), absorbs (flare + node
// bloom) or — neutral, background rain only — simply fades out on contact,
// fate deliberately unstaged. All timing is caller-supplied frames; motion is
// interpolate-driven.

import { interpolate, useCurrentFrame } from "remotion";
import { halationDefs, headHalo } from "../fx/Halation";
import { ease, photon, palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export type PhotonMode = "reflect" | "transmit" | "absorb" | "neutral";

export const PhotonBeam: React.FC<{
  readonly from: number; // scene-local entry frame
  readonly travelFrames: number;
  readonly start: readonly [number, number];
  readonly target: readonly [number, number];
  readonly exit: readonly [number, number]; // skid / through-and-out end point
  readonly mode: PhotonMode;
}> = ({ from, travelFrames, start, target, exit, mode }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from, from + travelFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame < from || p <= 0) {
    return null;
  }
  const hx = start[0] + (target[0] - start[0]) * p;
  const hy = start[1] + (target[1] - start[1]) * p;
  const headR = 6; // the travelling core; the halo is sized from it
  const tail = 90; // streak length behind the head
  const dx = target[0] - start[0];
  const dy = target[1] - start[1];
  const len = Math.hypot(dx, dy) || 1;
  const txp = hx - (dx / len) * tail;
  const typ = hy - (dy / len) * tail;
  const after = frame - (from + travelFrames);
  const afterP = interpolate(after, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  });
  const gone = after > (mode === "absorb" ? 30 : 20);
  if (gone) {
    return null;
  }
  let afterArt: React.ReactNode = null;
  if (after >= 0 && mode === "reflect") {
    const ex = target[0] + (exit[0] - target[0]) * afterP;
    const ey = target[1] + (exit[1] - target[1]) * afterP;
    afterArt = (
      <>
        <line x1={target[0]} y1={target[1]} x2={ex} y2={ey} stroke={photon.beam} strokeWidth={3} opacity={0.7 * (1 - afterP)} />
        <circle cx={target[0]} cy={target[1]} r={6 + afterP * 10} fill={palette.paperText} opacity={0.9 * (1 - afterP)} />
      </>
    );
  } else if (after >= 0 && mode === "transmit") {
    const ex = target[0] + (exit[0] - target[0]) * afterP;
    const ey = target[1] + (exit[1] - target[1]) * afterP;
    afterArt = (
      <line x1={target[0]} y1={target[1]} x2={ex} y2={ey} stroke={photon.beam} strokeWidth={4} opacity={0.35 * (1 - afterP)} />
    );
  } else if (after >= 0 && mode === "absorb") {
    afterArt = (
      <>
        <circle cx={target[0]} cy={target[1]} r={8 + afterP * 34} fill="none" stroke={photon.head} strokeWidth={3} opacity={0.8 * (1 - afterP)} />
        <circle cx={target[0]} cy={target[1]} r={14 * (1 - afterP)} fill={photon.head} opacity={0.7 * (1 - afterP)} />
      </>
    );
  } else if (after >= 0 && mode === "neutral") {
    // Head dissipates in place: no skid, no through-line, no bloom.
    afterArt = (
      <circle cx={target[0]} cy={target[1]} r={6 * (1 - afterP * 0.6)} fill={photon.head} opacity={0.8 * (1 - afterP)} />
    );
  }
  // TOK-6: the travelling head is a bare emitter, so a lens would scatter it.
  // One soft field, sized from the core and capped by glow.maxStopOpacity, drawn
  // under the streak so both the line and the core stay sharp. Background rain
  // (mode "neutral") is excluded on purpose: haloing every unfocused photon turns
  // the field into bokeh, which is the filtered look this pass must avoid. After
  // impact there is nothing to add, because each mode's own after-art already
  // carries the arrival.
  const halo =
    mode === "neutral" ? null : (
      <>
        {halationDefs("s3-photon-halo", "head", photon.head)}
        {headHalo("s3-photon-halo", hx, hy, headR)}
      </>
    );
  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {p < 1 ? (
        <>
          {halo}
          <line x1={txp} y1={typ} x2={hx} y2={hy} stroke={photon.beam} strokeWidth={5} opacity={0.85} strokeLinecap="round" />
          <circle cx={hx} cy={hy} r={headR} fill={photon.head} />
        </>
      ) : null}
      {afterArt}
    </svg>
  );
};
