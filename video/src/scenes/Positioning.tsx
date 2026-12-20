import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Logo3D } from "../components/Mark3D";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

export const Positioning: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];
  const words = t.posHeadline.split(" ");

  return (
    <AbsoluteFill>
      <Background glowA={C.violet} glowB={C.cyan} />
      <Logo3D
        size={820}
        style={{ left: 1020, top: 130 }}
        assembleDur={0}
        spin={0.017}
        phase={0.12}
      />
      <AbsoluteFill style={{ paddingLeft: 140, justifyContent: "center", width: 1060 }}>
        <div
          style={{
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 98,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: C.ink,
          }}
        >
          {words.map((w, i) => {
            const p = reveal(frame, 6 + i * 4, 22);
            const emphasis = /^(Lightweight|Linux|ringan)/i.test(w);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: "0.26em",
                  opacity: p,
                  translate: `0px ${interpolate(p, [0, 1], [36, 0])}px`,
                  color: emphasis ? C.cyan : C.ink,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 56, flexWrap: "wrap" }}>
          {t.posPills.map((label, i) => {
            const p = reveal(frame, 52 + i * 10, 22);
            return (
              <div
                key={label}
                style={{
                  padding: "14px 28px",
                  borderRadius: 999,
                  border: `1px solid ${C.line}`,
                  backgroundColor: C.panel,
                  fontFamily: mono,
                  fontWeight: 600,
                  fontSize: 30,
                  color: i === 0 ? C.cyan : i === 1 ? C.violet : C.green,
                  opacity: p,
                  translate: `0px ${interpolate(p, [0, 1], [24, 0])}px`,
                }}
              >
                {label}
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: body,
            fontSize: 34,
            color: C.ink3,
            opacity: reveal(frame, 90, 24),
          }}
        >
          Fluxa Tritama Indonesia · fluxa.co.id
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
