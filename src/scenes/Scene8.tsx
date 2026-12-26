// S8 — Lights On (63.0–75.0 s). P0 placeholder shell; artwork in P1.
// Carries the narration-free beat (2031–2076) and the closing fade (2232–2250).
import { SCENES } from "../timeline";
import { SceneShell } from "./SceneShell";

export const Scene8: React.FC = () => <SceneShell scene={SCENES[7]} index={7} />;
