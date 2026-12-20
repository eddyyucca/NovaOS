import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

const STEP_AT = 34;
const STEP_GAP = 22;

export const InstallScene: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];
  const total = t.installSteps.length;
  const progress = interpolate(frame, [STEP_AT, STEP_AT + total * STEP_GAP], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rotY = interpolate(frame, [0, 180], [14, 6]);
  const rotX = interpolate(frame, [0, 180], [6, 2]);

  return (
    <AbsoluteFill>
      <Background glowA={C.violet} glowB={C.cyan} />
      <AbsoluteFill style={{ paddingLeft: 140, paddingTop: 140 }}>
        <div
          style={{
            width: 760,
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 94,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: C.ink,
            opacity: reveal(frame, 4, 24),
            translate: `0px ${interpolate(reveal(frame, 4, 24), [0, 1], [30, 0])}px`,
          }}
        >
          {t.installTitle}
        </div>
        <div
          style={{
            marginTop: 56,
            width: 700,
            padding: "22px 30px",
            borderRadius: 18,
            border: `1px solid ${C.line}`,
            backgroundColor: C.os,
            fontFamily: mono,
            fontWeight: 600,
            fontSize: 34,
            color: C.white,
            opacity: reveal(frame, 20, 22),
          }}
        >
          <span style={{ color: C.cyan }}>$ </span>sudo nova-install
        </div>
        <div
          style={{
            marginTop: 20,
            width: 700,
            fontFamily: body,
            fontSize: 28,
            color: C.ink3,
            opacity: reveal(frame, 30, 22),
          }}
        >
          {t.installNote}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ perspective: 2400 }}>
        <div
          style={{
            position: "absolute",
            left: 1000,
            top: 150,
            width: 800,
            height: 780,
            borderRadius: 24,
            padding: "36px 40px",
            backgroundColor: C.panel,
            border: `1px solid ${C.line}`,
            boxShadow: `0 60px 140px rgba(0,0,0,0.55), 0 0 120px ${C.violet}22`,
            transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`,
            opacity: reveal(frame, 0, 26),
          }}
        >
          <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 44, color: C.cyan, marginBottom: 26 }}>
            FLUXA OS
            <span style={{ fontFamily: mono, fontWeight: 400, fontSize: 24, color: C.ink3, marginLeft: 18 }}>
              nova-install
            </span>
          </div>
          {t.installSteps.map(([name, desc], i) => {
            const start = STEP_AT + i * STEP_GAP;
            const active = frame >= start && frame < start + STEP_GAP;
            const done = frame >= start + STEP_GAP;
            const p = reveal(frame, 8 + i * 4, 18);
            return (
              <div
                key={name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  height: 88,
                  opacity: p,
                  translate: `${interpolate(p, [0, 1], [40, 0])}px 0px`,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: mono,
                    fontWeight: 600,
                    fontSize: 28,
                    color: done ? C.bg : active ? C.cyan : C.ink3,
                    backgroundColor: done ? C.green : "transparent",
                    border: `2px solid ${done ? C.green : active ? C.cyan : C.line}`,
                    boxShadow: active ? `0 0 28px ${C.cyan}88` : "none",
                  }}
                >
                  {done ? "✓" : i + 1}
                </div>
                <div>
                  <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 36, color: done || active ? C.ink : C.ink3 }}>
                    {name}
                  </div>
                  <div style={{ fontFamily: body, fontSize: 24, color: C.ink3 }}>{desc}</div>
                </div>
              </div>
            );
          })}
          <div
            style={{
              marginTop: 18,
              height: 14,
              borderRadius: 7,
              backgroundColor: "#1b2238",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
