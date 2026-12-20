import { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C } from "../theme";

type Star = { x: number; y: number; s: number; tw: number; sp: number };

/** Latar gelap brand + medan bintang yang bergerak pelan. Deterministik (random() Remotion). */
export const Background: React.FC<{ glowA?: string; glowB?: string }> = ({
  glowA = C.cyan,
  glowB = C.violet,
}) => {
  const frame = useCurrentFrame();
  const stars = useMemo<Star[]>(
    () =>
      Array.from({ length: 120 }, (_, i) => ({
        x: random(`sx${i}`) * 100,
        y: random(`sy${i}`) * 100,
        s: 1 + random(`ss${i}`) * 2.2,
        tw: random(`st${i}`) * Math.PI * 2,
        sp: 0.01 + random(`sp${i}`) * 0.05,
      })),
    [],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 50% at ${68 + Math.sin(frame * 0.01) * 4}% ${
            42 + Math.cos(frame * 0.012) * 4
          }%, ${glowA}33, transparent 70%), radial-gradient(ellipse 50% 45% at ${
            18 + Math.cos(frame * 0.01) * 4
          }% 88%, ${glowB}2e, transparent 70%)`,
        }}
      />
      {stars.map((st, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${st.x}%`,
            top: `${(st.y + frame * st.sp) % 100}%`,
            width: st.s,
            height: st.s,
            borderRadius: "50%",
            backgroundColor: i % 5 === 0 ? C.cyan : "#FFFFFF",
            opacity: 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.07 + st.tw)),
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
