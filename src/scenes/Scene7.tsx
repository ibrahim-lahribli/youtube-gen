// S7 — DC becomes AC (55.0–63.0 s). P0 placeholder shell; artwork in P3.
// The S7→S8 dissolve (frames 1845–1890) will be authored inside this scene's tail.
import { SCENES } from "../timeline";
import { SceneShell } from "./SceneShell";

export const Scene7: React.FC = () => <SceneShell scene={SCENES[6]} index={6} />;
