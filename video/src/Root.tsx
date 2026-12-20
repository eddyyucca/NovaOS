import { Composition, Folder } from "remotion";
import { FluxaVideo, SCENES, TOTAL_FRAMES } from "./FluxaVideo";
import { AuditScene } from "./scenes/AuditScene";
import { InstallScene } from "./scenes/InstallScene";
import { Intro } from "./scenes/Intro";
import { NetScene } from "./scenes/NetScene";
import { Outro } from "./scenes/Outro";
import { Positioning } from "./scenes/Positioning";
import { TerminalScene } from "./scenes/TerminalScene";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { FluxaVertical, V_TOTAL } from "./FluxaVertical";

const common = { width: WIDTH, height: HEIGHT, fps: FPS } as const;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Video utama dua bahasa */}
      <Composition id="FluxaOS-EN" component={FluxaVideo} durationInFrames={TOTAL_FRAMES} defaultProps={{ lang: "en" as const }} {...common} />
      <Composition id="FluxaOS-ID" component={FluxaVideo} durationInFrames={TOTAL_FRAMES} defaultProps={{ lang: "id" as const }} {...common} />

      {/* Versi vertikal 9:16 (Reels/TikTok/Shorts), tema galaksi */}
      <Composition id="FluxaOS-Vertical-EN" component={FluxaVertical} durationInFrames={V_TOTAL} defaultProps={{ lang: "en" as const }} width={1080} height={1920} fps={FPS} />
      <Composition id="FluxaOS-Vertical-ID" component={FluxaVertical} durationInFrames={V_TOTAL} defaultProps={{ lang: "id" as const }} width={1080} height={1920} fps={FPS} />

      {/* Tiap adegan bisa dipratinjau dan diedit sendiri di Studio */}
      <Folder name="Scenes">
        <Composition id="Intro" component={Intro} durationInFrames={SCENES.intro} defaultProps={{ lang: "en" as const }} {...common} />
        <Composition id="Positioning" component={Positioning} durationInFrames={SCENES.positioning} defaultProps={{ lang: "en" as const }} {...common} />
        <Composition id="Terminal" component={TerminalScene} durationInFrames={SCENES.terminal} defaultProps={{ lang: "en" as const }} {...common} />
        <Composition id="Audit" component={AuditScene} durationInFrames={SCENES.audit} defaultProps={{ lang: "en" as const }} {...common} />
        <Composition id="Network" component={NetScene} durationInFrames={SCENES.net} defaultProps={{ lang: "en" as const }} {...common} />
        <Composition id="Install" component={InstallScene} durationInFrames={SCENES.install} defaultProps={{ lang: "en" as const }} {...common} />
        <Composition id="Outro" component={Outro} durationInFrames={SCENES.outro} defaultProps={{ lang: "en" as const }} {...common} />
      </Folder>
    </>
  );
};
