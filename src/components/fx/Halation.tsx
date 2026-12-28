// P6 TOK-6: halation for warm light sources, and for nothing else.
//
// Halation belongs to a lens, not to a look: light from a bright source scatters
// inside the gate and returns as a soft halo around that source. So this module
// has no full-frame path. It hands out a radial gradient definition, plus the
// halo shape for a source that has none yet, and each call site is one specific
// emitter in one specific scene. No text, wire, grid line, electron, waveform or
// decorative rule is ever passed through here (brief 6.2).
//
// Two curves, both from tokens.glow:
//   head: a new halo under a small solid emitter (ART-3's photon head). Sized
//         from the core radius and capped by glow.maxStopOpacity, so the halo is
//         strictly dimmer than the core it belongs to.
//   edge: an existing hard-edged emissive keeps its geometry and its element
//         opacity and only its fill gains a falloff. Nothing new becomes bright;
//         the light already there is redistributed.
//
// Ids: a component rendered N times per frame emits N identical <defs> with the
// same id (PhotonBeam has fourteen instances in S3). SVG resolves url(#id) to
// the first match in document order, and every definition here is identical
// because the gradient keeps the default objectBoundingBox units, which makes it
// shape-relative rather than position-relative. Reusing one id across instances
// is therefore safe, the same way HouseExterior already reuses its gradient ids.

import { glow, palette } from "../../tokens";

export type HalationCurve = "head" | "edge";

// Every warm emissive in the palette. electronCyan and electronGlow are absent
// on purpose: the film's cool characters move through a warm world and must
// stay sharp, so they get no scatter.
export const WARM_SOURCE_COLORS = new Set<string>([
  palette.sunCore,
  palette.photonAmber,
  palette.sunBodyFrom,
  palette.sunBodyTo,
  palette.acAmber,
  palette.windowLight,
]);

const stopsFor = (curve: HalationCurve): readonly (readonly [number, number])[] =>
  glow[curve].stops;

const assertSourceAllowed = (id: string, curve: HalationCurve, color: string): void => {
  if (!glow.warmSourcesOnly || !WARM_SOURCE_COLORS.has(color)) {
    throw new Error(
      `Halation "${id}": ${color} is not a warm light source. Halation is source-specific (TOK-6); fix the call site instead of widening the palette.`,
    );
  }
  if (curve === "head") {
    const peak = Math.max(...stopsFor("head").map(([, stopOpacity]) => stopOpacity));
    if (peak > glow.maxStopOpacity) {
      throw new Error(
        `Halation "${id}": a new halo peaks at ${peak}, above glow.maxStopOpacity ${glow.maxStopOpacity}.`,
      );
    }
  }
};

export const halationDefs = (
  id: string,
  curve: HalationCurve,
  color: string,
): React.ReactElement => {
  assertSourceAllowed(id, curve, color);
  return (
    <defs>
      <radialGradient id={id}>
        {stopsFor(curve).map(([offset, stopOpacity]) => (
          <stop key={offset} offset={offset} stopColor={color} stopOpacity={stopOpacity} />
        ))}
      </radialGradient>
    </defs>
  );
};

export const halationFill = (id: string): string => `url(#${id})`;

// The new-emitter halo: one soft ellipse sized from the core it belongs to, so a
// caller never has to know the radius scale to place light correctly.
export const headHalo = (
  id: string,
  cx: number,
  cy: number,
  coreRadius: number,
): React.ReactElement => (
  <circle cx={cx} cy={cy} r={coreRadius * glow.head.radiusScale} fill={halationFill(id)} />
);
