import { Composition } from "remotion";
import { SolarExplainer } from "./SolarExplainer";
// durationInFrames/fps/width/height must match timeline.ts (TOTAL_FRAMES=2250,
// FPS=30, 1920x1080). timeline.ts validates the scene table on every import.
// Keeping the registration values as inline literals makes them Studio-editable.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SolarExplainer"
        component={SolarExplainer}
        durationInFrames={2250}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
