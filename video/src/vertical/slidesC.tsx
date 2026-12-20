import { AbsoluteFill, CanvasImage, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Logo3D } from "../components/Mark3D";
import { COPY, Lang } from "../copy";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";
import { COPY_V } from "./copyV";
import { Frame, panelStyle, useRise, tiltSide, tiltUp } from "./ui";

type P = { lang: Lang };

export const SInstall: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const t = COPY[lang];
  const steps = t.installSteps;
  const at = 24;
  const gap = 14;
  const prog = interpolate(frame, [at, at + steps.length * gap], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Frame kicker={v.installKicker} title={t.installTitle} titleSize={90} gap={36}>
      <div style={{ ...panelStyle, padding: "26px 30px", opacity: reveal(frame, 4, 14) }}>
        {steps.map(([h, d], i) => {
          const start = at + i * gap;
          const done = frame >= start + gap;
          const cur = frame >= start && !done;
          const p = reveal(frame, 10 + i * 4, 16);
          const col = done ? C.green : cur ? C.cyan : C.ink3;
          return (
            <div key={h} style={{ display: "flex", gap: 26, alignItems: "center", padding: "26px 0", opacity: p, transform: tiltSide(p, 40) }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  flex: "none",
                  borderRadius: "50%",
                  border: `3px solid ${col}`,
                  backgroundColor: done ? C.green : "transparent",
                  color: done ? C.bg : col,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: mono,
                  fontWeight: 600,
                  fontSize: 28,
                  boxShadow: cur ? `0 0 30px ${C.cyan}99` : "none",
                }}
              >
                {done ? "✓" : i + 1}
              </div>
              <div>
                <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 42, color: done || cur ? C.ink : C.ink2 }}>{h}</div>
                <div style={{ fontFamily: body, fontSize: 27, color: C.ink3 }}>{d}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 28 }}>
        <div style={{ height: 14, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${prog}%`, height: "100%", background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`, boxShadow: `0 0 20px ${C.cyan}` }} />
        </div>
        <div style={{ marginTop: 16, fontFamily: mono, fontWeight: 600, fontSize: 26, color: C.yellow, opacity: reveal(frame, 60, 16) }}>
          {t.installNote}
        </div>
      </div>
    </Frame>
  );
};

export const SProfiles: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const cols = [C.cyan, C.violet, C.green, C.yellow];
  return (
    <Frame kicker={v.profKicker} title={v.profTitle} gap={44}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        {v.profCards.map(([h, d], i) => {
          const p = reveal(frame, 14 + i * 9, 20);
          return (
            <div
              key={h}
              style={{
                ...panelStyle,
                padding: "34px 30px",
                minHeight: 340,
                opacity: p,
                transform: tiltUp(p, 60),
                borderTop: `5px solid ${cols[i]}`,
                boxShadow: `0 30px 90px rgba(0,0,0,0.45), 0 0 60px ${cols[i]}22`,
              }}
            >
              <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 56, letterSpacing: "-0.02em", color: cols[i] }}>{h}</div>
              <div style={{ marginTop: 16, fontFamily: body, fontSize: 34, lineHeight: 1.35, color: C.ink2 }}>{d}</div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};

export const SStatus: React.FC<P> = ({ lang }) => {
  const frame = useCurrentFrame();
  const v = COPY_V[lang];
  const Row: React.FC<{ text: string; i: number; done: boolean }> = ({ text, i, done }) => {
    const p = reveal(frame, (done ? 18 : 56) + i * 8, 16);
    const col = done ? C.green : C.yellow;
    return (
      <div style={{ display: "flex", gap: 20, alignItems: "center", padding: "18px 0", opacity: p, transform: tiltSide(p, 40) }}>
        <div style={{ width: 44, height: 44, flex: "none", borderRadius: 12, border: `2px solid ${col}`, color: col, fontFamily: mono, fontWeight: 600, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {done ? "✓" : "→"}
        </div>
        <div style={{ fontFamily: body, fontSize: 38, color: C.ink }}>{text}</div>
      </div>
    );
  };
  return (
    <Frame kicker={v.statusKicker} title={v.statusTitle} gap={44}>
      <div style={{ ...panelStyle, padding: "34px 36px", borderLeft: `6px solid ${C.green}`, opacity: reveal(frame, 6, 14) }}>
        <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 26, letterSpacing: "0.14em", color: C.green }}>{v.statusDoneLabel.toUpperCase()}</div>
        {v.statusDone.map((s, i) => (
          <Row key={s} text={s} i={i} done />
        ))}
      </div>
      <div style={{ ...panelStyle, marginTop: 30, padding: "34px 36px", borderLeft: `6px solid ${C.yellow}`, opacity: reveal(frame, 48, 16) }}>
        <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 26, letterSpacing: "0.14em", color: C.yellow }}>{v.statusNextLabel.toUpperCase()}</div>
        {v.statusNext.map((s, i) => (
          <Row key={s} text={s} i={i} done={false} />
        ))}
      </div>
    </Frame>
  );
};

export const SOutro: React.FC<P> = ({ lang }) => {
  const t = COPY[lang];
  const v = COPY_V[lang];
  const a = useRise(14, 24, 36);
  const b = useRise(30, 26, 36);
  const c = useRise(46, 20, 20);
  const d = useRise(66, 22, 20);
  return (
    <AbsoluteFill>
      {/* peredam gelap di belakang teks: galaksi tidak boleh mengurangi keterbacaan */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(3,4,11,0) 0%, rgba(3,4,11,0) 44%, rgba(3,4,11,0.84) 56%, rgba(3,4,11,0.92) 100%)",
        }}
      />
      <Logo3D size={900} style={{ left: 90, top: 130 }} camZ={5.2} assembleDur={0} spin={0.02} phase={0.2} fx />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 1010 }}>
        <div style={{ ...a, fontFamily: heading, fontWeight: 700, fontSize: 66, letterSpacing: "-0.03em", color: C.ink, textAlign: "center" }}>{t.outroGet}</div>
        <div
          style={{
            ...b,
            marginTop: 16,
            fontFamily: heading,
            fontWeight: 700,
            fontSize: 112,
            letterSpacing: "-0.03em",
            filter: "drop-shadow(0 0 30px rgba(6,196,249,0.35))",
            background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          os.fluxa.co.id
        </div>
        <div style={{ ...c, marginTop: 14, fontFamily: mono, fontWeight: 600, fontSize: 28, letterSpacing: "0.1em", color: C.ink2 }}>{v.outroKicker}</div>
        <div style={{ ...d, marginTop: 56, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: body, fontSize: 28, color: C.ink3 }}>{t.outroBy}</div>
          <CanvasImage src={staticFile("fluxa-logo-white.png")} style={{ width: 300, height: 115 }} />
          <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 32, color: C.blue }}>fluxa.co.id</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
