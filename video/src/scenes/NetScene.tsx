import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

export const COLS = 34;

/** Sinyal lalu lintas sintetis tapi deterministik; bergulir ke kiri seiring frame. */
export const signal = (idx: number, frame: number, row: number): number => {
  const s = idx + frame * 0.3;
  const base =
    0.34 + 0.26 * Math.sin(s * 0.33 + row * 1.7) + 0.16 * Math.sin(s * 0.91 + 1.3 + row) +
    0.14 * random(`n${row}-${Math.floor(s)}`);
  return Math.max(0.05, Math.min(1, base));
};

export const Bars: React.FC<{ rise: number }> = ({ rise }) => {
  const frame = useCurrentFrame();
  return (
    <group rotation={[-0.5, Math.sin(frame * 0.02) * 0.28, 0]} position={[0, -0.3, 0]}>
      {[0, 1].map((row) =>
        Array.from({ length: COLS }, (_, i) => {
          const h = signal(i, frame, row) * (row === 0 ? 2.9 : 1.9) * rise;
          const x = (i - (COLS - 1) / 2) * 0.3;
          const z = row === 0 ? -0.35 : 0.45;
          const color = row === 0 ? C.cyan : C.violet;
          return (
            <mesh key={`${row}-${i}`} position={[x, h / 2, z]} scale={[1, Math.max(h, 0.02), 1]}>
              <boxGeometry args={[0.2, 1, 0.26]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={i > COLS - 5 ? 0.95 : 0.4}
                metalness={0.3}
                roughness={0.35}
              />
            </mesh>
          );
        }),
      )}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 3.2]} />
        <meshStandardMaterial color="#0b1224" metalness={0.4} roughness={0.6} />
      </mesh>
    </group>
  );
};

export const NetScene: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];
  const rise = reveal(frame, 10, 40);
  const rxNow = signal(COLS - 1, frame, 0) * 62;
  const txNow = signal(COLS - 1, frame, 1) * 24;
  const est = 118 + Math.round(signal(COLS - 1, frame, 0) * 40);
  const tw = 30 + Math.round(signal(COLS - 1, frame, 1) * 24);

  return (
    <AbsoluteFill>
      <Background glowA={C.cyan} glowB={C.violet} />
      <ThreeCanvas
        width={1920}
        height={720}
        style={{ position: "absolute", left: 0, top: 330 }}
        camera={{ position: [0, 1.4, 8.6], fov: 36 }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 6, 5]} intensity={2.2} />
        <pointLight position={[-5, 3, 3]} intensity={70} color={C.cyan} />
        <pointLight position={[5, 2, 3]} intensity={60} color={C.violet} />
        <Bars rise={rise} />
      </ThreeCanvas>

      <AbsoluteFill style={{ paddingLeft: 140, paddingTop: 100 }}>
        <div
          style={{
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 92,
            letterSpacing: "-0.03em",
            lineHeight: 1.04,
            color: C.ink,
            opacity: reveal(frame, 4, 24),
            translate: `0px ${interpolate(reveal(frame, 4, 24), [0, 1], [30, 0])}px`,
          }}
        >
          {t.netTitle}
        </div>
        <div
          style={{
            marginTop: 22,
            width: 1250,
            fontFamily: body,
            fontSize: 36,
            lineHeight: 1.35,
            color: C.ink2,
            opacity: reveal(frame, 14, 24),
          }}
        >
          {t.netSub}
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          right: 120,
          top: 120,
          padding: "22px 30px",
          borderRadius: 20,
          border: `1px solid ${C.line}`,
          backgroundColor: C.panel,
          fontFamily: mono,
          fontSize: 30,
          lineHeight: 1.7,
          opacity: reveal(frame, 36, 22),
        }}
      >
        <div style={{ color: C.cyan, fontWeight: 600 }}>eth0</div>
        <div>
          <span style={{ color: C.green }}>↓ {t.netIn} </span>
          <span style={{ color: C.ink }}>{rxNow.toFixed(1).padStart(5)} MB/s</span>
        </div>
        <div>
          <span style={{ color: C.violet }}>↑ {t.netOut}</span>
          <span style={{ color: C.ink }}> {txNow.toFixed(1).padStart(5)} MB/s</span>
        </div>
        <div style={{ marginTop: 8, fontSize: 24, color: C.ink3 }}>
          ESTABLISHED <span style={{ color: C.green }}>{est}</span> · LISTEN{" "}
          <span style={{ color: C.yellow }}>9</span>
          <br />
          TIME_WAIT <span style={{ color: C.blue }}>{tw}</span> · SYN_RECV{" "}
          <span style={{ color: C.red }}>0</span>
        </div>
        <div style={{ marginTop: 6, fontFamily: body, fontSize: 20, color: C.ink3 }}>{t.sample}</div>
      </div>
    </AbsoluteFill>
  );
};
