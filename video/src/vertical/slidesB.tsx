import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame } from "remotion";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";
import { Gauge } from "../scenes/AuditScene";
import { Bars, COLS, signal } from "../scenes/NetScene";
import { COPY_V } from "./copyV";
import { Frame, panelStyle } from "./ui";

type P = { lang: Lang };
type Seg = [string, string];
type Item = { at: number; kind: "cmd"; text: string } | { at: number; kind: "out"; segs: Seg[] };

const ok: Seg[] = [["[", C.ink3], [" OK ", C.green], ["] ", C.ink3]];
const miss: Seg[] = [["[", C.ink3], ["MISS", C.red], ["] ", C.ink3]];
// Keluaran `nova doctor` / `nova net check` nyata dari tes boot CI (angka latensi = contoh).
const ITEMS: Item[] = [
  { at: 10, kind: "cmd", text: "nova doctor" },
  { at: 34, kind: "out", segs: [...ok, ["git      ", C.ink], ["2.43.0", C.ink3]] },
  { at: 40, kind: "out", segs: [...ok, ["docker   ", C.ink], ["29.1.3", C.ink3]] },
  { at: 46, kind: "out", segs: [...ok, ["python3  ", C.ink], ["3.12.3", C.ink3]] },
  { at: 52, kind: "out", segs: [...ok, ["tshark   ", C.ink], ["4.2.2", C.ink3]] },
  { at: 58, kind: "out", segs: [...ok, ["mtr      ", C.ink], ["0.95", C.ink3]] },
  { at: 64, kind: "out", segs: [...miss, ["kubectl", C.ink]] },
  { at: 80, kind: "cmd", text: "nova net check" },
  { at: 104, kind: "out", segs: [...ok, ["1.1.1.1    ", C.white], [":443 ", C.ink3], ["12.4 ms", C.green]] },
  { at: 112, kind: "out", segs: [...ok, ["8.8.8.8    ", C.white], [":53  ", C.ink3], ["14.1 ms", C.green]] },
  { at: 120, kind: "out", segs: [...ok, ["fluxa.co.id", C.white], [":443 ", C.ink3], ["21.7 ms", C.green]] },
];

export const STerminal: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const t = COPY[lang];
  const visible = ITEMS.filter((it) => frame >= it.at);
  const last = visible[visible.length - 1];
  const enter = reveal(frame, 8, 26);
  return (
    <Frame kicker={v.termKicker} title={v.termTitle} gap={50}>
      <div style={{ perspective: 2000 }}>
        <div
          style={{
            borderRadius: 26,
            overflow: "hidden",
            backgroundColor: C.os,
            border: `1px solid ${C.line}`,
            boxShadow: `0 50px 120px rgba(0,0,0,0.6), 0 0 120px ${C.cyan}22`,
            transform: `rotateX(${interpolate(frame, [0, 150], [10, 3])}deg)`,
            opacity: enter,
            translate: `0px ${interpolate(enter, [0, 1], [60, 0])}px`,
          }}
        >
          <div style={{ height: 62, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", backgroundColor: C.osBar, borderBottom: `1px solid ${C.line}` }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 17, height: 17, borderRadius: "50%", backgroundColor: c }} />
            ))}
            <div style={{ flex: 1, textAlign: "center", fontFamily: mono, fontSize: 22, color: C.ink3 }}>eddy@fluxa: ~</div>
            <div style={{ fontFamily: body, fontSize: 20, color: C.ink3 }}>{t.sample}</div>
          </div>
          <div style={{ padding: "30px 34px", height: 940, fontFamily: mono, fontSize: 38, lineHeight: 1.6, color: C.ink }}>
            {visible.map((it, i) => {
              if (it.kind === "cmd") {
                const n = Math.max(0, Math.min(it.text.length, Math.floor((frame - it.at) / 1.4)));
                const typing = it === last && n < it.text.length;
                const cursorOn = it === last && Math.floor(frame / 10) % 2 === 0;
                return (
                  <div key={i} style={{ marginTop: i === 0 ? 0 : 26 }}>
                    <span style={{ color: C.cyan, fontWeight: 600 }}>eddy</span>
                    <span style={{ color: C.ink3 }}>@</span>
                    <span style={{ color: C.violet, fontWeight: 600 }}>fluxa</span>
                    <span style={{ color: C.green }}> ❯ </span>
                    {it.text.slice(0, n)}
                    {(typing || cursorOn) && <span style={{ color: C.cyan }}>▌</span>}
                  </div>
                );
              }
              return (
                <div key={i} style={{ opacity: reveal(frame, it.at, 6), whiteSpace: "pre" }}>
                  {it.segs.map(([s, c], j) => (
                    <span key={j} style={{ color: c }}>
                      {s}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Frame>
  );
};

const SCORE = 82;
const SEG = 54;
const LIT = Math.round((SCORE / 100) * SEG);

export const SAudit: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const t = COPY[lang];
  const litF = interpolate(frame, [10, 78], [0, LIT], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const score = Math.round((litF / LIT) * SCORE);
  return (
    <Frame kicker={v.auditKicker} title={t.auditTitle} titleSize={88} gap={10}>
      <div style={{ position: "relative", height: 820, margin: "0 -40px" }}>
        <ThreeCanvas width={1000} height={820} camera={{ position: [0, 0, 6.2], fov: 38 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 4, 5]} intensity={2.2} />
          <pointLight position={[-4, 2, 3]} intensity={60} color={C.cyan} />
          <pointLight position={[4, -3, 2]} intensity={50} color={C.green} />
          <Gauge lit={Math.floor(litF)} />
        </ThreeCanvas>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: reveal(frame, 6, 16) }}>
          <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 190, lineHeight: 0.95, color: C.ink }}>{score}</div>
          <div style={{ fontFamily: body, fontSize: 32, color: C.ink3 }}>{t.auditScore}</div>
          <div style={{ marginTop: 10, fontFamily: mono, fontWeight: 600, fontSize: 36, color: C.green, opacity: reveal(frame, 78, 14) }}>
            {t.auditGrade} B
          </div>
        </div>
      </div>
      <div style={{ ...panelStyle, padding: "26px 32px", fontFamily: mono, fontSize: 32, lineHeight: 1.65 }}>
        {t.auditChecks.map(([name, st], i) => {
          const p = reveal(frame, 60 + i * 8, 14);
          return (
            <div key={name} style={{ opacity: p, translate: `${interpolate(p, [0, 1], [30, 0])}px 0px` }}>
              <span style={{ color: C.ink3 }}>[</span>
              <span style={{ color: st === "ok" ? C.green : C.yellow, fontWeight: 600 }}>{st === "ok" ? " OK " : "WARN"}</span>
              <span style={{ color: C.ink3 }}>] </span>
              <span style={{ color: C.ink }}>{name}</span>
            </div>
          );
        })}
        <div style={{ marginTop: 6, fontFamily: body, fontSize: 22, color: C.ink3 }}>{t.sample}</div>
      </div>
    </Frame>
  );
};

export const SNet: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const t = COPY[lang];
  const rise = reveal(frame, 8, 34);
  const rx = signal(COLS - 1, frame, 0) * 62;
  const tx = signal(COLS - 1, frame, 1) * 24;
  const est = 118 + Math.round(signal(COLS - 1, frame, 0) * 40);
  const tw = 30 + Math.round(signal(COLS - 1, frame, 1) * 24);
  return (
    <Frame kicker={v.netKicker} title={t.netTitle} titleSize={92} sub={t.netSub} gap={0}>
      <div style={{ position: "relative", height: 760, margin: "0 -76px" }}>
        <ThreeCanvas width={1080} height={760} camera={{ position: [0, 1.7, 11.8], fov: 36 }} style={{ position: "absolute", left: 0, top: 0 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 6, 5]} intensity={2.2} />
          <pointLight position={[-5, 3, 3]} intensity={70} color={C.cyan} />
          <pointLight position={[5, 2, 3]} intensity={60} color={C.violet} />
          <Bars rise={rise} />
        </ThreeCanvas>
      </div>
      <div style={{ ...panelStyle, padding: "26px 34px", fontFamily: mono, fontSize: 34, lineHeight: 1.6, opacity: reveal(frame, 30, 18) }}>
        <div style={{ color: C.cyan, fontWeight: 600 }}>eth0</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>
            <span style={{ color: C.green }}>↓ {t.netIn} </span>
            <span style={{ color: C.ink }}>{rx.toFixed(1).padStart(5)} MB/s</span>
          </span>
          <span>
            <span style={{ color: C.violet }}>↑ {t.netOut} </span>
            <span style={{ color: C.ink }}>{tx.toFixed(1).padStart(5)} MB/s</span>
          </span>
        </div>
        <div style={{ marginTop: 6, fontSize: 26, color: C.ink3 }}>
          ESTABLISHED <span style={{ color: C.green }}>{est}</span> · LISTEN <span style={{ color: C.yellow }}>9</span> · TIME_WAIT{" "}
          <span style={{ color: C.blue }}>{tw}</span>
        </div>
        <div style={{ marginTop: 4, fontFamily: body, fontSize: 22, color: C.ink3 }}>{t.sample}</div>
      </div>
    </Frame>
  );
};

export const SPerf: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const cols = [C.cyan, C.violet, C.green];
  return (
    <Frame kicker={v.perfKicker} title={v.perfTitle} gap={44}>
      <div style={{ display: "flex", gap: 22 }}>
        {v.perfTargets.map(([big, small], i) => {
          const p = reveal(frame, 14 + i * 8, 22);
          const col = i === 0 ? C.cyan : C.green;
          return (
            <div
              key={big}
              style={{
                ...panelStyle,
                flex: 1,
                padding: "46px 20px",
                textAlign: "center",
                opacity: p,
                scale: String(interpolate(p, [0, 1], [0.85, 1])),
                boxShadow: `0 30px 90px rgba(0,0,0,0.45), 0 0 70px ${col}2e`,
              }}
            >
              <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 86, letterSpacing: "-0.03em", color: col }}>{big}</div>
              <div style={{ marginTop: 4, fontFamily: body, fontSize: 32, color: C.ink2 }}>{small}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 14, fontFamily: body, fontSize: 24, color: C.ink3, opacity: reveal(frame, 34, 16) }}>{v.perfNote}</div>
      <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 20 }}>
        {v.perfRows.map(([h, d], i) => {
          const p = reveal(frame, 40 + i * 10, 18);
          return (
            <div key={h} style={{ ...panelStyle, padding: "34px 34px", borderLeft: `6px solid ${cols[i]}`, opacity: p, translate: `${interpolate(p, [0, 1], [-50, 0])}px 0px` }}>
              <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 38, color: cols[i] }}>{h}</div>
              <div style={{ marginTop: 6, fontFamily: body, fontSize: 28, lineHeight: 1.3, color: C.ink2 }}>{d}</div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};
