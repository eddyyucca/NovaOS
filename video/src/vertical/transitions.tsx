import { AbsoluteFill, interpolate } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";

type NoProps = Record<string, never>;
const layer = (children: React.ReactNode, style: React.CSSProperties) => (
  <AbsoluteFill style={{ perspective: 1500 }}>
    <AbsoluteFill style={style}>{children}</AbsoluteFill>
  </AbsoluteFill>
);
const mk = (component: React.FC<TransitionPresentationComponentProps<NoProps>>): (() => TransitionPresentation<NoProps>) =>
  () => ({ component, props: {} });

/** Terbang menembus: slide lama membesar dan memburam, slide baru datang dari kejauhan (efek warp). */
const Warp: React.FC<TransitionPresentationComponentProps<NoProps>> = ({ children, presentationDirection: d, presentationProgress: p }) => {
  if (d === "exiting") {
    return layer(children, {
      opacity: interpolate(p, [0, 0.55], [1, 0], { extrapolateRight: "clamp" }),
      transform: `scale(${interpolate(p, [0, 1], [1, 2.2])}) translateZ(0)`,
      filter: `blur(${interpolate(p, [0, 1], [0, 26])}px)`,
    });
  }
  return layer(children, {
    opacity: interpolate(p, [0.35, 1], [0, 1], { extrapolateLeft: "clamp" }),
    transform: `scale(${interpolate(p, [0, 1], [0.5, 1])}) translateZ(0)`,
    filter: `blur(${interpolate(p, [0, 1], [30, 0])}px)`,
  });
};

/** Pintu terbuka: slide lama berayun terbuka dari tepi kiri, slide baru muncul dari kedalaman. */
const Swing: React.FC<TransitionPresentationComponentProps<NoProps>> = ({ children, presentationDirection: d, presentationProgress: p }) => {
  if (d === "exiting") {
    return layer(children, {
      transformOrigin: "0% 50%",
      transform: `rotateY(${interpolate(p, [0, 1], [0, -88])}deg)`,
      opacity: interpolate(p, [0.6, 1], [1, 0], { extrapolateLeft: "clamp" }),
      backfaceVisibility: "hidden",
    });
  }
  return layer(children, {
    transform: `translateZ(${interpolate(p, [0, 1], [-700, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
    opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
  });
};

/** Jatuh ke belakang: slide lama rebah ke belakang, slide baru naik dari bawah sambil menegak. */
const Fall: React.FC<TransitionPresentationComponentProps<NoProps>> = ({ children, presentationDirection: d, presentationProgress: p }) => {
  if (d === "exiting") {
    return layer(children, {
      transformOrigin: "50% 0%",
      transform: `translateY(${interpolate(p, [0, 1], [0, -260])}px) rotateX(${interpolate(p, [0, 1], [0, -62])}deg)`,
      opacity: interpolate(p, [0.2, 0.9], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    });
  }
  return layer(children, {
    transformOrigin: "50% 100%",
    transform: `translateY(${interpolate(p, [0, 1], [900, 0])}px) rotateX(${interpolate(p, [0, 1], [48, 0])}deg)`,
    opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
  });
};

export const IRIS_CENTER_Y = 0.55;
export const IRIS_MAX = 1320;
/** Iris: slide baru terbuka sebagai lingkaran yang membesar; slide lama mengecil ke belakang. */
const Iris: React.FC<TransitionPresentationComponentProps<NoProps>> = ({ children, presentationDirection: d, presentationProgress: p }) => {
  if (d === "exiting") {
    return layer(children, {
      transform: `scale(${interpolate(p, [0, 1], [1, 0.86])})`,
      opacity: interpolate(p, [0.3, 1], [1, 0.15], { extrapolateLeft: "clamp" }),
      filter: `blur(${interpolate(p, [0, 1], [0, 10])}px)`,
    });
  }
  return (
    <AbsoluteFill style={{ clipPath: `circle(${p * IRIS_MAX}px at 50% ${IRIS_CENTER_Y * 100}%)` }}>{children}</AbsoluteFill>
  );
};

export const warp = mk(Warp);
export const swing = mk(Swing);
export const fall = mk(Fall);
export const iris = mk(Iris);
