import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Lang } from "./copy";
import { AuditScene } from "./scenes/AuditScene";
import { InstallScene } from "./scenes/InstallScene";
import { Intro } from "./scenes/Intro";
import { NetScene } from "./scenes/NetScene";
import { Outro } from "./scenes/Outro";
import { Positioning } from "./scenes/Positioning";
import { TerminalScene } from "./scenes/TerminalScene";

export const TRANSITION = 15;
export const SCENES = {
  intro: 150,
  positioning: 150,
  terminal: 240,
  audit: 210,
  net: 180,
  install: 180,
  outro: 210,
} as const;

/** Total = jumlah adegan - (jumlah transisi x durasi transisi). */
export const TOTAL_FRAMES =
  Object.values(SCENES).reduce((a, b) => a + b, 0) - (Object.keys(SCENES).length - 1) * TRANSITION;

const T = () => linearTiming({ durationInFrames: TRANSITION });

export const FluxaVideo: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Intro" durationInFrames={150}>
      <Intro lang={lang} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={T()} />
    <TransitionSeries.Sequence name="Positioning" durationInFrames={150}>
      <Positioning lang={lang} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={T()} />
    <TransitionSeries.Sequence name="Terminal" durationInFrames={240}>
      <TerminalScene lang={lang} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={T()} />
    <TransitionSeries.Sequence name="Audit" durationInFrames={210}>
      <AuditScene lang={lang} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={T()} />
    <TransitionSeries.Sequence name="Network" durationInFrames={180}>
      <NetScene lang={lang} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={T()} />
    <TransitionSeries.Sequence name="Install" durationInFrames={180}>
      <InstallScene lang={lang} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={T()} />
    <TransitionSeries.Sequence name="Outro" durationInFrames={210}>
      <Outro lang={lang} />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
