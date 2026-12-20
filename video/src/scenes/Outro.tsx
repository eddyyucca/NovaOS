import { AbsoluteFill, CanvasImage, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Logo3D } from "../components/Mark3D";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

export const Outro: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];

  return (
    <AbsoluteFill>
      <Background />
      <Logo3D
        size={620}
        style={{ left: (1920 - 620) / 2, top: -20 }}
        camZ={5.2}
        assembleDur={0}
        spin={0.02}
        phase={0.2}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 520 }}>
        <div
          style={{
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 92,
            letterSpacing: "-0.03em",
            color: C.ink,
            opacity: reveal(frame, 6, 24),
            translate: `0px ${interpolate(reveal(frame, 6, 24), [0, 1], [30, 0])}px`,
          }}
        >
          {t.outroGet}
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 118,
            letterSpacing: "-0.02em",
            background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
            WebkitBackgroundClip: "text",
            color: "transparent",
            opacity: reveal(frame, 22, 26),
            translate: `0px ${interpolate(reveal(frame, 22, 26), [0, 1], [30, 0])}px`,
          }}
        >
          os.fluxa.co.id
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: mono,
            fontWeight: 600,
            fontSize: 32,
            color: C.ink3,
            opacity: reveal(frame, 44, 22),
          }}
        >
          {t.outroFree}
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 92,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
          opacity: reveal(frame, 62, 26),
        }}
      >
        <div style={{ fontFamily: body, fontSize: 30, color: C.ink3 }}>{t.outroBy}</div>
        <CanvasImage src={staticFile("fluxa-logo-white.png")} style={{ width: 250, height: 96 }} />
        <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 30, color: C.blue }}>fluxa.co.id</div>
      </div>
    </AbsoluteFill>
  );
};
