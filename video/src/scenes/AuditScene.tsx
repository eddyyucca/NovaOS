import { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

const SEGMENTS = 54;
const SWEEP = 270; // derajat
const SCORE = 82;
const LIT = Math.round((SCORE / 100) * SEGMENTS);

export const Gauge: React.FC<{ lit: number }> = ({ lit }) => {
  const frame = useCurrentFrame();
  const colors = useMemo(() => {
    const a = new THREE.Color(C.cyan);
    const b = new THREE.Color(C.green);
    return Array.from({ length: SEGMENTS }, (_, k) => a.clone().lerp(b, k / (SEGMENTS - 1)));
  }, []);

  return (
    <group
      rotation={[-0.2 + Math.sin(frame * 0.02) * 0.08, Math.sin(frame * 0.025) * 0.38, 0]}
      scale={1.0}
    >
      {Array.from({ length: SEGMENTS }, (_, k) => {
        const deg = 225 - (k * SWEEP) / (SEGMENTS - 1);
        const th = (deg * Math.PI) / 180;
        const on = k < lit;
        // segmen yang baru menyala sedikit "meletup" (lebih tinggi)
        const pop = on ? 1 + 0.5 * Math.max(0, 1 - (lit - k) / 3) : 1;
        return (
          <mesh
            key={k}
            position={[Math.cos(th) * 1.45, Math.sin(th) * 1.45, 0]}
            rotation={[0, 0, th - Math.PI / 2]}
            scale={[1, pop, 1]}
          >
            <boxGeometry args={[0.085, 0.34, 0.16]} />
            <meshStandardMaterial
              color={on ? colors[k] : "#1b2238"}
              emissive={on ? colors[k] : "#0a0f1e"}
              emissiveIntensity={on ? 0.85 : 0.2}
              metalness={0.3}
              roughness={0.35}
            />
          </mesh>
        );
      })}
      <mesh rotation={[0, 0, frame * 0.01]}>
        <torusGeometry args={[1.1, 0.012, 8, 160]} />
        <meshStandardMaterial color={C.violet} emissive={C.violet} emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
};

export const AuditScene: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];

  const litF = interpolate(frame, [26, 120], [0, LIT], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lit = Math.floor(litF);
  const score = Math.round((litF / LIT) * SCORE);

  return (
    <AbsoluteFill>
      <Background glowA={C.green} glowB={C.cyan} />
      <ThreeCanvas
        width={900}
        height={900}
        style={{ position: "absolute", left: 60, top: 90 }}
        camera={{ position: [0, 0, 6.6], fov: 38 }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <pointLight position={[-4, 2, 3]} intensity={60} color={C.cyan} />
        <pointLight position={[4, -3, 2]} intensity={50} color={C.green} />
        <Gauge lit={lit} />
      </ThreeCanvas>

      <div
        style={{
          position: "absolute",
          left: 60,
          top: 90,
          width: 900,
          height: 900,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: reveal(frame, 20, 20),
        }}
      >
        <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 210, lineHeight: 0.95, color: C.ink }}>
          {score}
        </div>
        <div style={{ fontFamily: body, fontSize: 36, color: C.ink3, marginTop: 6 }}>{t.auditScore}</div>
        <div
          style={{
            marginTop: 14,
            fontFamily: mono,
            fontWeight: 600,
            fontSize: 38,
            color: C.green,
            opacity: reveal(frame, 118, 16),
          }}
        >
          {t.auditGrade} B
        </div>
      </div>

      <AbsoluteFill style={{ left: 1010, width: 810, paddingTop: 110 }}>
        <div
          style={{
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 84,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: C.ink,
            opacity: reveal(frame, 4, 24),
            translate: `0px ${interpolate(reveal(frame, 4, 24), [0, 1], [30, 0])}px`,
          }}
        >
          {t.auditTitle}
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: body,
            fontSize: 36,
            lineHeight: 1.35,
            color: C.ink2,
            opacity: reveal(frame, 14, 24),
          }}
        >
          {t.auditSub}
        </div>

        <div
          style={{
            marginTop: 44,
            padding: "26px 32px",
            borderRadius: 20,
            border: `1px solid ${C.line}`,
            backgroundColor: C.panel,
            fontFamily: mono,
            fontSize: 30,
            lineHeight: 1.75,
            opacity: reveal(frame, 40, 20),
          }}
        >
          {t.auditChecks.map(([name, st], i) => {
            const p = reveal(frame, 56 + i * 12, 18);
            return (
              <div key={name} style={{ opacity: p, translate: `${interpolate(p, [0, 1], [30, 0])}px 0px` }}>
                <span style={{ color: C.ink3 }}>[</span>
                <span style={{ color: st === "ok" ? C.green : C.yellow, fontWeight: 600 }}>
                  {st === "ok" ? " OK " : "WARN"}
                </span>
                <span style={{ color: C.ink3 }}>] </span>
                <span style={{ color: C.ink }}>{name}</span>
                {st === "warn" && (
                  <div style={{ color: C.yellow, fontSize: 25, paddingLeft: 92, lineHeight: 1.4 }}>
                    → {t.auditHint}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 18, fontFamily: body, fontSize: 24, color: C.ink3, opacity: reveal(frame, 60, 20) }}>
          {t.sample}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
