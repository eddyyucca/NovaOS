import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import type { TransitionPresentation } from "@remotion/transitions";
import { cube } from "@remotion/transitions/cube";
import { flip } from "@remotion/transitions/flip";
import { Lang } from "./copy";
import { C } from "./theme";
import { Galaxy } from "./vertical/Galaxy";
import { SCommands, SDiff, SIntro, SPositioning, SToolkit } from "./vertical/slidesA";
import { SAudit, SNet, SPerf, STerminal } from "./vertical/slidesB";
import { SInstall, SOutro, SProfiles, SStatus } from "./vertical/slidesC";
import { fall, iris, IRIS_CENTER_Y, IRIS_MAX, swing, warp } from "./vertical/transitions";
import { SLIDE_THEME, V_EASE } from "./vertical/theme3d";
import { AccentCtx, Hud } from "./vertical/ui";

export const V_T = 14; // transisi 3D (~0,47 detik): cukup untuk terbaca, tetap cepat
type Slide = { name: string; dur: number; El: React.FC<{ lang: Lang }> };

export const V_SLIDES: Slide[] = [
  { name: "Intro", dur: 118, El: SIntro },
  { name: "Positioning", dur: 104, El: SPositioning },
  { name: "Different", dur: 126, El: SDiff },
  { name: "Toolkit", dur: 126, El: SToolkit },
  { name: "Commands", dur: 136, El: SCommands },
  { name: "Terminal", dur: 156, El: STerminal },
  { name: "Audit", dur: 136, El: SAudit },
  { name: "Network", dur: 126, El: SNet },
  { name: "Perf", dur: 126, El: SPerf },
  { name: "Install", dur: 136, El: SInstall },
  { name: "Profiles", dur: 116, El: SProfiles },
  { name: "Status", dur: 116, El: SStatus },
  { name: "Outro", dur: 156, El: SOutro },
];

/** Jenis transisi ke slide berikutnya (12 transisi). */
type Kind = "warp" | "cubeR" | "fall" | "iris" | "flip" | "cubeB" | "swing" | "cubeL";
const KINDS: Kind[] = ["warp", "cubeR", "fall", "iris", "flip", "cubeB", "warp", "swing", "cubeL", "fall", "iris", "warp"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentationFor = (k: Kind): TransitionPresentation<any> => {
  switch (k) {
    case "warp": return warp();
    case "swing": return swing();
    case "fall": return fall();
    case "iris": return iris();
    case "flip": return flip({ direction: "from-right", perspective: 1600 });
    case "cubeR": return cube({ direction: "from-right", perspective: 1800 });
    case "cubeL": return cube({ direction: "from-left", perspective: 1800 });
    case "cubeB": return cube({ direction: "from-bottom", perspective: 1800 });
  }
};

/** Mulai tiap slide; transisi ke slide i berlangsung di [starts[i], starts[i] + V_T]. */
export const V_STARTS = V_SLIDES.map((_, i) => V_SLIDES.slice(0, i).reduce((a, s) => a + s.dur - V_T, 0));
export const V_TOTAL = V_STARTS[V_STARTS.length - 1] + V_SLIDES[V_SLIDES.length - 1].dur;

/** Efek pendamping transisi: kilat warna aksen, kilau lensa horizontal, dan cincin untuk transisi iris. */
const TransitionFX: React.FC = () => {
  const frame = useCurrentFrame();
  const j = V_STARTS.findIndex((s, i) => i > 0 && frame >= s && frame <= s + V_T);
  if (j < 0) return null;
  const raw = (frame - V_STARTS[j]) / V_T;
  const e = V_EASE(raw);
  const bell = Math.sin(Math.PI * raw);
  const accent = SLIDE_THEME[j].accent;
  const kind = KINDS[j - 1];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          opacity: bell * (kind === "warp" ? 0.5 : 0.3),
          background: `radial-gradient(circle at 50% 50%, ${accent}cc 0%, ${accent}44 38%, transparent 70%)`,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          height: 4,
          marginTop: -2,
          opacity: bell * 0.9,
          transform: `scaleX(${0.15 + bell * 0.95})`,
          background: `linear-gradient(90deg, transparent, ${C.white}, transparent)`,
          boxShadow: `0 0 40px 8px ${accent}, 0 0 120px 20px ${accent}66`,
          filter: "blur(1px)",
        }}
      />
      {kind === "iris" && (
        <div
          style={{
            position: "absolute",
            left: 540 - e * IRIS_MAX,
            top: 1920 * IRIS_CENTER_Y - e * IRIS_MAX,
            width: e * IRIS_MAX * 2,
            height: e * IRIS_MAX * 2,
            borderRadius: "50%",
            border: `${interpolate(raw, [0, 1], [10, 2])}px solid ${accent}`,
            boxShadow: `0 0 60px ${accent}, inset 0 0 60px ${accent}88`,
            opacity: 1 - raw * raw,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const FluxaVertical: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const index = V_STARTS.filter((s, i) => i > 0 && frame >= s + V_T / 2).length;
  const timing = linearTiming({ durationInFrames: V_T, easing: V_EASE });
  const accent = SLIDE_THEME[index].accent;
  return (
    <AbsoluteFill>
      <Galaxy starts={V_STARTS} T={V_T} />
      <TransitionSeries>
        {V_SLIDES.flatMap(({ name, dur, El }, i) => {
          const seq = (
            <TransitionSeries.Sequence key={name} name={name} durationInFrames={dur}>
              <AccentCtx.Provider value={SLIDE_THEME[i].accent}>
                <El lang={lang} />
              </AccentCtx.Provider>
            </TransitionSeries.Sequence>
          );
          return i === V_SLIDES.length - 1
            ? [seq]
            : [seq, <TransitionSeries.Transition key={`t${i}`} presentation={presentationFor(KINDS[i])} timing={timing} />];
        })}
      </TransitionSeries>
      <TransitionFX />
      <Hud index={index} total={V_SLIDES.length} progress={frame / V_TOTAL} accent={accent} />
    </AbsoluteFill>
  );
};
