import { Easing, AbsoluteFill, useCurrentFrame } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Lang } from "./copy";
import { Galaxy } from "./vertical/Galaxy";
import { SCommands, SDiff, SIntro, SPositioning, SToolkit } from "./vertical/slidesA";
import { SAudit, SNet, SPerf, STerminal } from "./vertical/slidesB";
import { SInstall, SOutro, SProfiles, SStatus } from "./vertical/slidesC";
import { Hud } from "./vertical/ui";

export const V_T = 9; // transisi cepat (0,3 detik)
type Slide = { name: string; dur: number; El: React.FC<{ lang: Lang }> };

export const V_SLIDES: Slide[] = [
  { name: "Intro", dur: 110, El: SIntro },
  { name: "Positioning", dur: 100, El: SPositioning },
  { name: "Different", dur: 120, El: SDiff },
  { name: "Toolkit", dur: 120, El: SToolkit },
  { name: "Commands", dur: 130, El: SCommands },
  { name: "Terminal", dur: 150, El: STerminal },
  { name: "Audit", dur: 130, El: SAudit },
  { name: "Network", dur: 120, El: SNet },
  { name: "Perf", dur: 120, El: SPerf },
  { name: "Install", dur: 130, El: SInstall },
  { name: "Profiles", dur: 110, El: SProfiles },
  { name: "Status", dur: 110, El: SStatus },
  { name: "Outro", dur: 150, El: SOutro },
];

const starts = V_SLIDES.map((_, i) => V_SLIDES.slice(0, i).reduce((a, s) => a + s.dur - V_T, 0));
export const V_TOTAL = starts[starts.length - 1] + V_SLIDES[V_SLIDES.length - 1].dur;
const mids = starts.slice(1).map((s) => s + V_T / 2);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PRES: any[] = [
  slide({ direction: "from-bottom" }),
  fade(),
  slide({ direction: "from-right" }),
  wipe({ direction: "from-bottom" }),
  slide({ direction: "from-bottom" }),
  fade(),
];

export const FluxaVertical: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const index = mids.filter((m) => frame >= m).length;
  const timing = linearTiming({ durationInFrames: V_T, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  return (
    <AbsoluteFill>
      <Galaxy pulses={mids} />
      <TransitionSeries>
        {V_SLIDES.flatMap(({ name, dur, El }, i) => {
          const seq = (
            <TransitionSeries.Sequence key={name} name={name} durationInFrames={dur}>
              <El lang={lang} />
            </TransitionSeries.Sequence>
          );
          return i === V_SLIDES.length - 1
            ? [seq]
            : [seq, <TransitionSeries.Transition key={`t${i}`} presentation={PRES[i % PRES.length]} timing={timing} />];
        })}
      </TransitionSeries>
      <Hud index={index} total={V_SLIDES.length} progress={frame / V_TOTAL} />
    </AbsoluteFill>
  );
};
