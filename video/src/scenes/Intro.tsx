import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Logo3D } from "../components/Mark3D";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

export const Intro: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];

  return (
    <AbsoluteFill>
      <Background />
      <Logo3D
        size={860}
        style={{ left: (1920 - 860) / 2, top: -60 }}
        camZ={5.3}
        assembleAt={4}
        assembleDur={52}
        spin={0.022}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 130 }}>
        <div
          style={{
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 132,
            letterSpacing: "-0.03em",
            lineHeight: 1,
            background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
            WebkitBackgroundClip: "text",
            color: "transparent",
            opacity: reveal(frame, 58, 26),
            translate: `0px ${interpolate(reveal(frame, 58, 26), [0, 1], [40, 0])}px`,
          }}
        >
          Fluxa OS
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: body,
            fontWeight: 500,
            fontSize: 58,
            color: C.ink2,
            opacity: reveal(frame, 76, 26),
            translate: `0px ${interpolate(reveal(frame, 76, 26), [0, 1], [30, 0])}px`,
          }}
        >
          {t.tagline}
        </div>
        <div
          style={{
            marginTop: 30,
            padding: "10px 26px",
            borderRadius: 999,
            border: `1px solid ${C.line}`,
            backgroundColor: C.panel,
            fontFamily: mono,
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: "0.08em",
            color: C.ink2,
            opacity: reveal(frame, 98, 22),
          }}
        >
          {t.badge}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
