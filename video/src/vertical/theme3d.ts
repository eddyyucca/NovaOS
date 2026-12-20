import { Easing } from "remotion";
import { C } from "../theme";

/** Easing yang sama dipakai transisi dan efek pendamping (cincin, kilat) supaya selalu sinkron. */
export const V_EASE = Easing.bezier(0.65, 0, 0.35, 1);

export type GalaxyCfg = {
  /** posisi pusat galaksi di ruang 3D (kamera di z=11) */
  p: [number, number, number];
  /** kemiringan (rad) */
  rx: number;
  rz: number;
  scale: number;
};

/** Satu entri per slide: aksen warna + pose galaksi. Pose berubah halus saat transisi sehingga latar ikut "bergerak". */
export const SLIDE_THEME: { accent: string; g: GalaxyCfg }[] = [
  { accent: C.cyan, g: { p: [0.6, 1.5, -2.5], rx: 1.0, rz: -0.3, scale: 1.0 } }, // Intro (di belakang logo)
  { accent: C.violet, g: { p: [2.2, -3.2, -3], rx: 1.18, rz: 0.35, scale: 1.05 } }, // Positioning
  { accent: C.violet, g: { p: [-1.6, -4.3, -3], rx: 1.1, rz: -0.4, scale: 1.1 } }, // First boot
  { accent: C.cyan, g: { p: [-2.0, -3.6, -3], rx: 0.95, rz: -0.5, scale: 1.1 } }, // Different
  { accent: C.violet, g: { p: [2.0, -4.0, -2], rx: 1.25, rz: 0.2, scale: 1.0 } }, // Toolkit
  { accent: C.blue, g: { p: [-1.5, -3.4, -3], rx: 1.05, rz: 0.55, scale: 1.1 } }, // Commands
  { accent: C.green, g: { p: [1.8, -4.2, -2.5], rx: 1.2, rz: -0.25, scale: 1.0 } }, // Terminal
  { accent: C.green, g: { p: [0, -4.4, -3], rx: 0.9, rz: 0.4, scale: 1.15 } }, // Audit
  { accent: C.cyan, g: { p: [-2.2, -3.8, -3], rx: 1.15, rz: -0.6, scale: 1.05 } }, // Network
  { accent: C.violet, g: { p: [1.6, -3.9, -3], rx: 1.0, rz: 0.3, scale: 1.1 } }, // Perf
  { accent: C.blue, g: { p: [-1.8, -4.1, -2.5], rx: 1.22, rz: -0.35, scale: 1.0 } }, // Install
  { accent: C.yellow, g: { p: [2.0, -4.3, -3], rx: 0.98, rz: 0.5, scale: 1.1 } }, // Profiles
  { accent: C.green, g: { p: [-1.2, -4.0, -3], rx: 1.12, rz: -0.2, scale: 1.05 } }, // Status
  { accent: C.cyan, g: { p: [0.4, 1.0, -2.5], rx: 1.02, rz: -0.28, scale: 1.0 } }, // Outro (di belakang logo)
];
