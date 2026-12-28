// SolarExplainer — the 75 s composition root.
// Scene timing comes from src/timeline.ts (the single source of truth);
// eight explicitly authored Sequence nodes on one named Track keep each
// scene a separately editable block in Remotion Studio. The P6 grain is not
// an overlay track: it is an additive SVG filter applied to the whole scene
// stack (see components/fx/GrainOverlay).

import { Audio, Marker, Sequence, Track, staticFile } from "remotion";
import { AUDIO_CUES, cueVolume } from "./audio";
import { GrainOverlay } from "./components/fx/GrainOverlay";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";
import { Scene5 } from "./scenes/Scene5";
import { Scene6 } from "./scenes/Scene6";
import { Scene7 } from "./scenes/Scene7";
import { Scene8 } from "./scenes/Scene8";
import {
  BEAT,
  CLOSING_FADE,
  S4_BEATS,
  S6_BEATS,
  S7_BEATS,
  S7_DISSOLVE,
  SCENES,
} from "./timeline";

export const SolarExplainer: React.FC = () => {
  return (
    <>
      <GrainOverlay>
        <Track name="Scenes">
          <Sequence
            name="S1 The Promise"
            from={SCENES[0].from}
            durationInFrames={SCENES[0].durationInFrames}
          >
            <Scene1 />
          </Sequence>
          <Sequence
            name="S2 The Semiconductor"
            from={SCENES[1].from}
            durationInFrames={SCENES[1].durationInFrames}
          >
            <Scene2 />
          </Sequence>
          <Sequence
            name="S3 Photons Arrive"
            from={SCENES[2].from}
            durationInFrames={SCENES[2].durationInFrames}
          >
            <Scene3 />
          </Sequence>
          <Sequence
            name="S4 One Way Only"
            from={SCENES[3].from}
            durationInFrames={SCENES[3].durationInFrames}
          >
            <Scene4 />
          </Sequence>
          <Sequence
            name="S5 Direct Current"
            from={SCENES[4].from}
            durationInFrames={SCENES[4].durationInFrames}
          >
            <Scene5 />
          </Sequence>
          <Sequence
            name="S6 The Mismatch"
            from={SCENES[5].from}
            durationInFrames={SCENES[5].durationInFrames}
          >
            <Scene6 />
          </Sequence>
          <Sequence
            name="S7 DC becomes AC"
            from={SCENES[6].from}
            durationInFrames={SCENES[6].durationInFrames}
          >
            <Scene7 />
          </Sequence>
          <Sequence
            name="S8 Lights On"
            from={SCENES[7].from}
            durationInFrames={SCENES[7].durationInFrames}
          >
            <Scene8 />
          </Sequence>
        </Track>
      </GrainOverlay>
      <Track name="Audio">
        {AUDIO_CUES.map((cue) => (
          <Sequence
            key={cue.id}
            name={cue.id}
            from={cue.from}
            durationInFrames={cue.durationInFrames}
          >
            <Audio
              src={staticFile(cue.file)}
              volume={(localFrame) => cueVolume(cue, localFrame)}
            />
          </Sequence>
        ))}
      </Track>
      <Track name="Marks">
        {SCENES.map((scene) => (
          <Marker
            key={scene.id}
            from={scene.from}
            name={`${scene.id} ${scene.name}`}
          />
        ))}
        <Marker
          from={S7_DISSOLVE.from}
          durationInFrames={S7_DISSOLVE.durationInFrames}
          name="S7→S8 dissolve (1845–1890)"
          color="#FFC96B"
        />
        <Marker
          from={BEAT.from}
          durationInFrames={BEAT.durationInFrames}
          name="Narration-free beat (2031–2076)"
          color="#4FD1E3"
        />
        <Marker
          from={CLOSING_FADE.from}
          durationInFrames={CLOSING_FADE.durationInFrames}
          name="Closing fade (2232–2250)"
          color="#F4F1EA"
        />
        <Marker
          from={S4_BEATS.separationFrom}
          name="P2 chain: pair reaches static band (882)"
          color="#FFD27A"
        />
        <Marker
          from={S4_BEATS.collectionFrom}
          name="P2 chain: collection at contacts (966)"
          color="#4FD1E3"
        />
        <Marker
          from={S4_BEATS.externalFrom}
          name="P2 chain: loop closes (1038)"
          color="#F4F1EA"
        />
        <Marker
          from={S6_BEATS.axis}
          name="P3: shared zero axis strokes in (1380)"
          color="#FFD27A"
        />
        <Marker
          from={S7_BEATS.ledOn}
          name="P3: hard cut, inverter LED on (1650)"
          color="#FFC96B"
        />
        <Marker
          from={S7_BEATS.drawFrom}
          name="P3: amber sine starts drawing (1656)"
          color="#4FD1E3"
        />
      </Track>
    </>
  );
};
