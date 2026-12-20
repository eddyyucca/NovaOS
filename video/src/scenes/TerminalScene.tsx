import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

type Seg = [string, string];
type Item =
  | { at: number; kind: "cmd"; text: string }
  | { at: number; kind: "out"; segs: Seg[] };

const ok: Seg[] = [["[", C.ink3], [" OK ", C.green], ["] ", C.ink3]];
const miss: Seg[] = [["[", C.ink3], ["MISS", C.red], ["] ", C.ink3]];

const ITEMS: Item[] = [
  { at: 18, kind: "cmd", text: "nova doctor" },
  { at: 50, kind: "out", segs: [...ok, ["git       ", C.ink], ["git version 2.43.0", C.ink3]] },
  { at: 57, kind: "out", segs: [...ok, ["docker    ", C.ink], ["Docker version 29.1.3", C.ink3]] },
  { at: 64, kind: "out", segs: [...ok, ["python3   ", C.ink], ["Python 3.12.3", C.ink3]] },
  { at: 71, kind: "out", segs: [...ok, ["tshark    ", C.ink], ["TShark 4.2.2", C.ink3]] },
  { at: 78, kind: "out", segs: [...ok, ["mtr       ", C.ink], ["mtr 0.95", C.ink3]] },
  { at: 85, kind: "out", segs: [...miss, ["kubectl", C.ink]] },
  { at: 112, kind: "cmd", text: "nova net check" },
  { at: 146, kind: "out", segs: [...ok, ["1.1.1.1", C.white], [":443       ", C.ink], ["12.4 ms", C.green]] },
  { at: 156, kind: "out", segs: [...ok, ["8.8.8.8", C.white], [":53        ", C.ink], ["14.1 ms", C.green]] },
  { at: 166, kind: "out", segs: [...ok, ["fluxa.co.id", C.white], [":443  ", C.ink], ["21.7 ms", C.green]] },
];

const Prompt: React.FC = () => (
  <>
    <span style={{ color: C.cyan, fontWeight: 600 }}>eddy</span>
    <span style={{ color: C.ink3 }}>@</span>
    <span style={{ color: C.violet, fontWeight: 600 }}>fluxa</span>
    <span style={{ color: C.yellow }}> ~ </span>
    <span style={{ color: C.green }}>❯ </span>
  </>
);

export const TerminalScene: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => {
  const frame = useCurrentFrame();
  const t = COPY[lang];

  const visible = ITEMS.filter((it) => frame >= it.at);
  const last = visible[visible.length - 1];

  const rotY = interpolate(frame, [0, 240], [-17, -7]);
  const rotX = interpolate(frame, [0, 240], [7, 3]);
  const enter = reveal(frame, 0, 30);

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ paddingLeft: 140, paddingTop: 120 }}>
        <div
          style={{
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 90,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            width: 700,
            color: C.ink,
            opacity: reveal(frame, 4, 24),
            translate: `0px ${interpolate(reveal(frame, 4, 24), [0, 1], [30, 0])}px`,
          }}
        >
          {t.termTitle}
        </div>
        <div
          style={{
            marginTop: 28,
            width: 640,
            fontFamily: body,
            fontSize: 38,
            lineHeight: 1.35,
            color: C.ink2,
            opacity: reveal(frame, 16, 24),
          }}
        >
          {t.termSub}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ perspective: 2400 }}>
        <div
          style={{
            position: "absolute",
            left: 820,
            top: 200,
            width: 1020,
            height: 700,
            borderRadius: 22,
            overflow: "hidden",
            backgroundColor: C.os,
            border: `1px solid ${C.line}`,
            boxShadow: `0 60px 140px rgba(0,0,0,0.6), 0 0 120px ${C.cyan}22`,
            transform: `rotateY(${rotY}deg) rotateX(${rotX}deg)`,
            transformOrigin: "50% 50%",
            opacity: enter,
          }}
        >
          <div
            style={{
              height: 52,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 22px",
              backgroundColor: C.osBar,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 15, height: 15, borderRadius: "50%", backgroundColor: c }} />
            ))}
            <div style={{ flex: 1, textAlign: "center", fontFamily: mono, fontSize: 20, color: C.ink3 }}>
              eddy@fluxa: ~
            </div>
            <div style={{ fontFamily: body, fontSize: 18, color: C.ink3 }}>{t.sample}</div>
          </div>
          <div style={{ padding: "26px 32px", fontFamily: mono, fontSize: 28, lineHeight: 1.62, color: C.ink }}>
            {visible.map((it, i) => {
              if (it.kind === "cmd") {
                const n = Math.max(0, Math.min(it.text.length, Math.floor((frame - it.at) / 1.8)));
                const typing = it === last && n < it.text.length;
                const cursorOn = it === last && Math.floor(frame / 15) % 2 === 0;
                return (
                  <div key={i} style={{ marginTop: i === 0 ? 0 : 18 }}>
                    <Prompt />
                    {it.text.slice(0, n)}
                    {(typing || cursorOn) && <span style={{ color: C.cyan }}>▌</span>}
                  </div>
                );
              }
              return (
                <div key={i} style={{ opacity: reveal(frame, it.at, 8), whiteSpace: "pre" }}>
                  {it.segs.map(([s, c], j) => (
                    <span key={j} style={{ color: c }}>
                      {s}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(115deg, rgba(255,255,255,0.07), transparent 38%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
