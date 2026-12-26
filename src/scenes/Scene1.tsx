// S1 — The Promise (0.0–7.0 s). P0 placeholder shell; artwork in P1.
import { SCENES } from "../timeline";
import { SceneShell } from "./SceneShell";

export const Scene1: React.FC = () => <SceneShell scene={SCENES[0]} index={0} />;
