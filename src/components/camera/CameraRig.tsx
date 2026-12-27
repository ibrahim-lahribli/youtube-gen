// Shared camera wrapper. The scene supplies the keyframe data as a pure
// frame→pose function; this is the single smallest component that needs the
// whole pose. Adds the brief's "subtle lens breathing" on the exterior shots.

import { useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../tokens";

export type CameraPose = {
  readonly scale: number;
  readonly tx: number;
  readonly ty: number;
  readonly origin: string;
};

const BREATH_PERIOD = 54; // frames — full in/out cycle of the breathing loop
const BREATH_AMOUNT = 0.002; // ±0.2 % — well inside motion.cameraDriftPerSecond

const triangle = (t: number): number => (t < 0.5 ? t * 2 : 2 - t * 2);

export const CameraRig: React.FC<{
  readonly frameToPose: (frame: number, fps: number) => CameraPose;
  readonly breathing?: boolean;
  readonly children: React.ReactNode;
}> = ({ frameToPose, breathing = true, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = frameToPose(frame, fps);
  const breath = breathing
    ? 1 +
      BREATH_AMOUNT *
        (2 * ease.inOutSoft(triangle((frame % BREATH_PERIOD) / BREATH_PERIOD)) - 1)
    : 1;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: pose.origin,
        scale: String(pose.scale * breath),
        translate: `${pose.tx}px ${pose.ty}px`,
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
};
