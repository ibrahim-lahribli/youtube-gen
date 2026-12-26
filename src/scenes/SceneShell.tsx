// P0 placeholder renderer for scene shells. Replaced scene-by-scene in P1–P3
// with actual artwork; kept identical in structure so the Studio timeline
// shows eight separately editable blocks.

import { AbsoluteFill } from "remotion";
import { palette, safe, type } from "../tokens";
import { endFrame, sceneRangeLabel, type SceneSpec } from "../timeline";

const numberBadge = (n: number) => String(n).padStart(2, "0");

export const SceneShell: React.FC<{ readonly scene: SceneSpec; readonly index: number }> = ({
  scene,
  index,
}) => {
  const accent = palette[scene.accent];
  const accentAlt = scene.accentAlt ? palette[scene.accentAlt] : null;
  const background = accentAlt
    ? `linear-gradient(105deg, ${accent} 0%, ${palette.ink} 55%, ${accentAlt} 100%)`
    : `linear-gradient(105deg, ${accent} 0%, ${palette.ink} 55%)`;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.ink,
        backgroundImage: background,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: type.labelFamily,
      }}
    >
      {/* Accent bar keyed per scene so boundary frames are identifiable */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 18,
          backgroundColor: accentAlt ? `linear-gradient(90deg, ${accent}, ${accentAlt})` : accent,
        }}
      />
      <div
        style={{
          fontSize: 140,
          letterSpacing: type.labelTracking,
          color: palette.paperText,
          opacity: type.paperOpacity,
          fontWeight: 600,
        }}
      >
        {scene.id}
      </div>
      <div
        style={{
          fontSize: 64,
          color: palette.paperText,
          opacity: type.paperOpacity,
          marginTop: 24,
        }}
      >
        {scene.name}
      </div>
      <div
        style={{
          fontSize: type.sizes.supporting,
          color: palette.paperText,
          opacity: 0.6,
          marginTop: 32,
          letterSpacing: type.labelTracking,
        }}
      >
        {sceneRangeLabel(scene)}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: safe.topBottom,
          left: safe.side,
          fontSize: type.sizes.label,
          color: palette.paperText,
          opacity: 0.6,
          letterSpacing: type.labelTracking,
        }}
      >
        {`SCENE ${numberBadge(index + 1)} / ${numberBadge(8)} — PLACEHOLDER`}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: safe.topBottom,
          right: safe.side,
          fontSize: type.sizes.label,
          color: palette.paperText,
          opacity: 0.6,
          letterSpacing: type.labelTracking,
        }}
      >
        {`ends at frame ${endFrame(scene)}`}
      </div>
    </AbsoluteFill>
  );
};
