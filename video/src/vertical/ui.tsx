import { createContext, ReactNode, useContext } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { reveal } from "../anim";
import { body, heading, mono } from "../fonts";
import { C } from "../theme";

/** Warna aksen slide aktif (diisi FluxaVertical). */
export const AccentCtx = createContext<string>(C.cyan);

/** Naik dari bawah dengan kemiringan 3D (rotateX) dan maju dari kedalaman. */
export const tiltUp = (p: number, y = 40) =>
  `perspective(1400px) translate3d(0px, ${y * (1 - p)}px, ${-150 * (1 - p)}px) rotateX(${26 * (1 - p)}deg)`;
/** Masuk dari samping dengan putaran rotateY. */
export const tiltSide = (p: number, x = 40) =>
  `perspective(1400px) translate3d(${x * (1 - p)}px, 0px, ${-130 * (1 - p)}px) rotateY(${(x > 0 ? -1 : 1) * 26 * (1 - p)}deg)`;

export const panelStyle: React.CSSProperties = {
  backgroundColor: "rgba(7,11,24,0.66)",
  border: `1px solid ${C.line}`,
  borderRadius: 28,
  backdropFilter: "blur(16px)",
  boxShadow: "0 30px 90px rgba(0,0,0,0.45)",
};

/** Muncul dari bawah: opacity + translate, dipakai di hampir semua elemen. */
export const useRise = (start: number, dur = 20, dist = 36) => {
  const frame = useCurrentFrame();
  const p = reveal(frame, start, dur);
  return { opacity: p, transform: tiltUp(p, dist) } as React.CSSProperties;
};

/** Kerangka slide: area aman untuk Reels/TikTok (atas ~180, bawah ~270). */
export const Frame: React.FC<{
  kicker: string;
  title: string;
  titleSize?: number;
  sub?: string;
  children?: ReactNode;
  gap?: number;
}> = ({ kicker, title, titleSize = 98, sub, children, gap = 44 }) => {
  const accent = useContext(AccentCtx);
  const k = useRise(0, 18, 20);
  const t = useRise(4, 22);
  const s = useRise(12, 22);
  return (
    <AbsoluteFill style={{ padding: "190px 76px 290px" }}>
      <div
        style={{
          ...k,
          fontFamily: mono,
          fontWeight: 600,
          fontSize: 28,
          letterSpacing: "0.16em",
          color: accent,
          textShadow: "0 2px 18px rgba(3,4,11,0.95)",
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          ...t,
          marginTop: 18,
          fontFamily: heading,
          fontWeight: 700,
          fontSize: titleSize,
          lineHeight: 1.03,
          letterSpacing: "-0.03em",
          color: C.ink,
          textWrap: "balance",
          textShadow: "0 4px 36px rgba(3,4,11,0.9), 0 0 8px rgba(3,4,11,0.6)",
        }}
      >
        {title}
      </div>
      {sub && (
        <div style={{ ...s, marginTop: 20, fontFamily: body, fontSize: 36, lineHeight: 1.35, color: C.ink, textShadow: "0 2px 20px rgba(3,4,11,0.95)" }}>{sub}</div>
      )}
      <div style={{ marginTop: gap, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 0 }}>{children}</div>
    </AbsoluteFill>
  );
};

/** Bar HUD global: merek kecil, penghitung slide, dan progres. Berada di luar TransitionSeries. */
export const Hud: React.FC<{ index: number; total: number; progress: number; accent: string }> = ({ index, total, progress, accent }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div
      style={{
        position: "absolute",
        left: 76,
        right: 76,
        top: 84,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: mono,
        fontWeight: 600,
        fontSize: 24,
        letterSpacing: "0.12em",
      }}
    >
      <div style={{ color: C.ink }}>
        FLUXA<span style={{ color: accent }}> OS</span>
        <span style={{ color: C.ink3 }}> · NOVA</span>
      </div>
      <div style={{ color: C.ink3 }}>
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
    </div>
    <div style={{ position: "absolute", left: 76, right: 76, top: 132, height: 4, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.1)" }}>
      <div
        style={{
          width: `${progress * 100}%`,
          height: "100%",
          borderRadius: 4,
          background: `linear-gradient(90deg, ${C.cyan}, ${accent})`,
          boxShadow: `0 0 18px ${accent}aa`,
        }}
      />
    </div>
  </AbsoluteFill>
);
