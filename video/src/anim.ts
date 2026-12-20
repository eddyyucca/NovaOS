import { Easing, interpolate } from "remotion";

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 -> 1 mulai frame `start`, selama `dur` frame, dengan easing halus. */
export const reveal = (frame: number, start: number, dur = 24): number =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

/** Pudar keluar menjelang akhir adegan. */
export const fadeOut = (frame: number, total: number, dur = 12): number =>
  interpolate(frame, [total - dur, total], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
