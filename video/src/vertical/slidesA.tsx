import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Logo3D } from "../components/Mark3D";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";
import { COPY_V } from "./copyV";
import { Frame, panelStyle, useRise } from "./ui";

type P = { lang: Lang };
const accent = { cyan: C.cyan, violet: C.violet, green: C.green } as const;

export const SIntro: React.FC<P> = ({ lang }) => {
  const t = COPY[lang];
  const a = useRise(52, 26, 40);
  const b = useRise(68, 26, 30);
  const c = useRise(88, 22, 20);
  return (
    <AbsoluteFill>
      <Logo3D size={1080} style={{ left: 0, top: 150 }} camZ={5.4} assembleAt={2} assembleDur={46} spin={0.022} />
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
      <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 124, lineHeight: 1.04, letterSpacing: "-0.035em", color: C.ink }}>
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
                translate: `0px ${interpolate(p, [0, 1], [44, 0])}px`,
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
                translate: `${interpolate(p, [0, 1], [-50, 0])}px 0px`,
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
                translate: `0px ${interpolate(p, [0, 1], [50, 0])}px`,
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
      <div style={{ ...panelStyle, padding: "14px 34px" }}>
        {v.cmdRows.map(([cmd, d], i) => {
          const p = reveal(frame, 16 + i * 7, 16);
          return (
            <div
              key={cmd}
              style={{
                padding: "30px 0",
                borderBottom: i < v.cmdRows.length - 1 ? `1px solid ${C.line}` : "none",
                opacity: p,
                translate: `${interpolate(p, [0, 1], [60, 0])}px 0px`,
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
