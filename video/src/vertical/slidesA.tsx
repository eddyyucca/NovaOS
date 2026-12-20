import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Logo3D } from "../components/Mark3D";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";
import { COPY_V } from "./copyV";
import { Frame, panelStyle, useRise, tiltSide, tiltUp } from "./ui";

type P = { lang: Lang };
const accent = { cyan: C.cyan, violet: C.violet, green: C.green } as const;

export const SIntro: React.FC<P> = ({ lang }) => {
  const t = COPY[lang];
  const a = useRise(52, 26, 40);
  const b = useRise(68, 26, 30);
  const c = useRise(88, 22, 20);
  return (
    <AbsoluteFill>
      <Logo3D size={1080} style={{ left: 0, top: 150 }} camZ={5.4} assembleAt={2} assembleDur={46} spin={0.022} fx />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
        <div
          style={{
            ...a,
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 168,
            letterSpacing: "-0.035em",
            lineHeight: 1,
            background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          Fluxa OS
        </div>
        <div style={{ ...b, marginTop: 20, fontFamily: body, fontWeight: 500, fontSize: 56, color: C.ink2 }}>{t.tagline}</div>
        <div
          style={{
            ...c,
            marginTop: 34,
            padding: "12px 28px",
            borderRadius: 999,
            border: `1px solid ${C.line}`,
            backgroundColor: C.panel,
            fontFamily: mono,
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: "0.1em",
            color: C.ink2,
          }}
        >
          {t.badge}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SPositioning: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const words = v.posHeadline.split(" ");
  return (
    <AbsoluteFill style={{ padding: "0 76px", justifyContent: "center" }}>
      <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 112, lineHeight: 1.06, letterSpacing: "-0.035em", color: C.ink, textWrap: "balance" }}>
        {words.map((w, i) => {
          const p = reveal(frame, 2 + i * 3, 18);
          const emph = /^(Lightweight|Linux|ringan)/i.test(w);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "0.24em",
                opacity: p,
                transform: tiltUp(p, 44),
                color: emph ? C.cyan : C.ink,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 60, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
        {v.posPills.map((label, i) => {
          const p = reveal(frame, 44 + i * 8, 18);
          const col = [C.cyan, C.violet, C.green][i];
          return (
            <div
              key={label}
              style={{
                ...panelStyle,
                borderRadius: 999,
                padding: "16px 34px",
                fontFamily: mono,
                fontWeight: 600,
                fontSize: 34,
                color: col,
                opacity: p,
                transform: tiltSide(p, -50),
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const SDiff: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const cols = [C.cyan, C.violet, C.green, C.yellow];
  return (
    <Frame kicker={v.diffKicker} title={v.diffTitle} gap={50}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {v.diffRows.map(([h, d], i) => {
          const p = reveal(frame, 22 + i * 10, 20);
          return (
            <div
              key={h}
              style={{
                ...panelStyle,
                display: "flex",
                gap: 28,
                alignItems: "center",
                padding: "42px 36px",
                opacity: p,
                transform: tiltUp(p, 50),
              }}
            >
              <div
                style={{
                  width: 70,
                  height: 70,
                  flex: "none",
                  borderRadius: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: mono,
                  fontWeight: 600,
                  fontSize: 32,
                  color: C.bg,
                  backgroundColor: cols[i],
                  boxShadow: `0 0 34px ${cols[i]}77`,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 50, color: C.ink, letterSpacing: "-0.02em" }}>{h}</div>
                <div style={{ marginTop: 6, fontFamily: body, fontSize: 32, lineHeight: 1.3, color: C.ink2 }}>{d}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};

export const SToolkit: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  let n = 0;
  return (
    <Frame kicker={v.toolKicker} title={v.toolTitle} titleSize={92} gap={40}>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        {v.toolGroups.map((g) => {
          const col = accent[g.color];
          const gp = reveal(frame, 14 + n * 3, 16);
          return (
            <div key={g.name} style={{ ...panelStyle, padding: "34px 34px", opacity: gp }}>
              <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 28, letterSpacing: "0.14em", color: col }}>
                {g.name.toUpperCase()}
              </div>
              <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 12 }}>
                {g.items.map((it) => {
                  const p = reveal(frame, 20 + n++ * 3, 14);
                  return (
                    <div
                      key={it}
                      style={{
                        padding: "14px 26px",
                        borderRadius: 16,
                        border: `1px solid ${col}66`,
                        backgroundColor: `${col}1a`,
                        fontFamily: mono,
                        fontWeight: 600,
                        fontSize: 36,
                        color: C.ink,
                        opacity: p,
                        scale: String(interpolate(p, [0, 1], [0.7, 1])),
                      }}
                    >
                      {it}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};

export const SCommands: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  return (
    <Frame kicker={v.cmdKicker} title={v.cmdTitle} gap={44}>
      <div style={{ ...panelStyle, padding: "14px 34px", opacity: reveal(frame, 4, 14) }}>
        {v.cmdRows.map(([cmd, d], i) => {
          const p = reveal(frame, 16 + i * 7, 16);
          return (
            <div
              key={cmd}
              style={{
                padding: "30px 0",
                borderBottom: i < v.cmdRows.length - 1 ? `1px solid ${C.line}` : "none",
                opacity: p,
                transform: tiltSide(p, 60),
              }}
            >
              <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 48 }}>
                <span style={{ color: C.green }}>❯ </span>
                <span style={{ color: C.cyan }}>nova</span>
                <span style={{ color: C.ink }}> {cmd.replace("nova ", "")}</span>
              </div>
              <div style={{ marginTop: 6, paddingLeft: 44, fontFamily: body, fontSize: 30, color: C.ink3 }}>{d}</div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};

// Layar sambutan asli (`nova welcome`), disalin dari keluaran perintahnya di lebar 80 kolom.
const LOGO_ASCII = [
  " _____  _      _   _ __  __    _    ",
  "|  ___|| |    | | | |\\ \\/ /   / \\   ",
  "| |_   | |    | | | | \\  /   / _ \\  ",
  "|  _|  | |___ | |_| | /  \\  / ___ \\ ",
  "|_|    |_____| \\___/ /_/\\_\\/_/   \\_\\",
];
// Isi kotak `nova welcome` (tanpa karakter bingkai; bingkai digambar dengan border CSS agar garisnya menyambung).
const WELCOME: [string, string][][] = [
  [["Selamat datang di Fluxa OS 0.1.0 “Nova”", C.cyan], ["  -  by Fluxa Tritama Indonesia", C.violet]],
  [],
  [["nova doctor", C.cyan], ["       cek toolchain dev/DevOps/jaringan", C.ink]],
  [["nova audit", C.cyan], ["        skor keamanan server + saran perbaikan", C.ink]],
  [["nova net watch", C.cyan], ["    dashboard jaringan live", C.ink]],
  [["nova net check", C.cyan], ["    cek DNS + konektivitas TCP", C.ink]],
  [["nova --help", C.cyan], ["       semua perintah", C.ink]],
  [],
  [["Resmi: https://fluxa.co.id    Unduh & dokumentasi: https://os.fluxa.co.id", C.ink3]],
];
const lerpHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};

export const SFirstBoot: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const enter = reveal(frame, 6, 24);
  const LOGIN_END = 34;
  const typed = Math.max(0, Math.min(5, Math.floor((frame - 12) / 2)));
  const cur = Math.floor(frame / 9) % 2 === 0;
  return (
    <Frame kicker={v.bootKicker} title={v.bootTitle} gap={44}>
      <div style={{ margin: "0 -44px", perspective: 2000 }}>
        <div
          style={{
            borderRadius: 24,
            overflow: "hidden",
            backgroundColor: C.os,
            border: `1px solid ${C.line}`,
            boxShadow: `0 50px 120px rgba(0,0,0,0.6), 0 0 120px ${C.violet}2a`,
            opacity: enter,
            transform: `${tiltUp(enter, 60)} rotateX(${interpolate(frame, [0, 126], [7, 1.5])}deg)`,
          }}
        >
          <div style={{ height: 56, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", backgroundColor: C.osBar, borderBottom: `1px solid ${C.line}` }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: c }} />
            ))}
            <div style={{ flex: 1, textAlign: "center", fontFamily: mono, fontSize: 21, color: C.ink3 }}>tty1 · fluxa-live</div>
          </div>
          <div style={{ padding: "26px 22px", height: 680, fontFamily: mono, fontSize: 19.5, lineHeight: 1.5, color: C.ink, whiteSpace: "pre" }}>
            {frame < LOGIN_END ? (
              <div style={{ fontSize: 26, lineHeight: 1.6 }}>
                <div style={{ color: C.ink3 }}>Fluxa OS 0.1.0 “Nova” · tty1</div>
                <div>
                  <span style={{ color: C.ink }}>fluxa-live login: </span>
                  <span style={{ color: C.cyan }}>{"fluxa".slice(0, typed)}</span>
                  {cur && <span style={{ color: C.cyan }}>▌</span>}
                </div>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 31, lineHeight: 1.12, marginBottom: 34 }}>
                  {LOGO_ASCII.map((ln, i) => {
                    const p = reveal(frame, LOGIN_END + i * 3, 10);
                    return (
                      <div key={i} style={{ opacity: p, transform: `translateX(${(1 - p) * -30}px)`, fontWeight: 700 }}>
                        {ln.split("").map((ch, j) => (
                          <span key={j} style={{ color: lerpHex(C.cyan, C.violet, j / (ln.length - 1)) }}>
                            {ch}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
                <div
                  style={{
                    position: "relative",
                    width: "78ch",
                    border: `2px solid ${C.violet}`,
                    borderRadius: 10,
                    padding: "22px 14px 14px",
                    opacity: reveal(frame, LOGIN_END + 14, 10),
                  }}
                >
                  <div style={{ position: "absolute", top: -17, left: 18, padding: "0 10px", backgroundColor: C.os, color: C.violet, fontWeight: 700 }}>
                    FLUXA OS
                  </div>
                  {WELCOME.map((segs, i) => {
                    const p = reveal(frame, LOGIN_END + 18 + i * 3, 8);
                    return (
                      <div key={i} style={{ opacity: p, minHeight: "1.5em" }}>
                        {segs.map(([t, c], j) => (
                          <span key={j} style={{ color: c, fontWeight: i === 0 && j === 0 ? 700 : 400 }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: 22, fontSize: 24, opacity: reveal(frame, 84, 10) }}>
                  <span style={{ color: C.ink }}>  {v.bootLive} </span>
                  <span style={{ color: C.green, fontWeight: 600 }}>[Y/n]</span>
                  {cur && <span style={{ color: C.cyan }}> ▌</span>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div style={{ ...panelStyle, marginTop: 28, alignSelf: "flex-start", borderRadius: 999, padding: "14px 30px", fontFamily: body, fontSize: 27, color: C.ink2, opacity: reveal(frame, 60, 16) }}>{v.bootNote}</div>
    </Frame>
  );
};
