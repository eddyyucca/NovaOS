import { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C } from "../theme";
import { GalaxyCfg, SLIDE_THEME, V_EASE } from "./theme3d";

const ARMS = 3;
const RADIUS = 8;
const N = 42000;

const glowTexture = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

/** Pusat galaksi (hangat-putih) -> cyan -> ungu -> biru tua di tepi. Warna brand Fluxa. */
const build = () => {
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const inner = new THREE.Color("#FFF4E0");
  const cyan = new THREE.Color(C.cyan);
  const violet = new THREE.Color(C.violet);
  const edge = new THREE.Color("#2A3A8F");
  const tmp = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const disk = random(`gd${i}`) < 0.14; // sebagian bintang tersebar merata di piringan, bukan di lengan
    const t = Math.pow(random(`gr${i}`), disk ? 1.25 : 1.55);
    const r = t * RADIUS;
    const arm = ((i % ARMS) / ARMS) * Math.PI * 2;
    const ang = disk ? random(`ga${i}`) * Math.PI * 2 : arm + r * 0.78;
    const scatter = disk ? 0.45 + r * 0.04 : 0.1 + r * 0.055;
    const g = () => random(`g${i}a`) + random(`g${i}b`) + random(`g${i}c`) - 1.5;
    const sx = (random(`gx${i}`) + random(`gx2${i}`) + random(`gx3${i}`) - 1.5) * scatter * 2;
    const sz = (random(`gz${i}`) + random(`gz2${i}`) + random(`gz3${i}`) - 1.5) * scatter * 2;
    const sy = g() * 0.5 * (1 - t * 0.7) * (0.5 + (1 - t) * 1.6);
    pos[i * 3] = Math.cos(ang) * r + sx;
    pos[i * 3 + 1] = sy;
    pos[i * 3 + 2] = Math.sin(ang) * r + sz;
    if (t < 0.12) tmp.copy(inner).lerp(cyan, t / 0.12);
    else if (t < 0.5) tmp.copy(cyan).lerp(violet, (t - 0.12) / 0.38);
    else tmp.copy(violet).lerp(edge, (t - 0.5) / 0.5);
    col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
};

const buildStars = () => {
  const n = 2600;
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = random(`su${i}`) * 2 - 1;
    const a = random(`sa${i}`) * Math.PI * 2;
    const rr = 26 + random(`sr${i}`) * 30;
    const s = Math.sqrt(1 - u * u);
    p.set([Math.cos(a) * s * rr, u * rr, Math.sin(a) * s * rr], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  return g;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Pose + warna galaksi pada frame tertentu: berhenti di tiap slide, bergeser halus saat transisi. */
const poseAt = (frame: number, starts: number[], T: number) => {
  let k = 0;
  starts.forEach((s, i) => {
    if (frame >= s) k = i;
  });
  const raw = k === 0 ? 1 : Math.min(1, Math.max(0, (frame - starts[k]) / T));
  const e = k === 0 ? 1 : V_EASE(raw);
  const a: GalaxyCfg = SLIDE_THEME[Math.max(0, k - 1)].g;
  const b: GalaxyCfg = SLIDE_THEME[k].g;
  const col = new THREE.Color(SLIDE_THEME[Math.max(0, k - 1)].accent).lerp(new THREE.Color(SLIDE_THEME[k].accent), e);
  return {
    p: [lerp(a.p[0], b.p[0], e), lerp(a.p[1], b.p[1], e), lerp(a.p[2], b.p[2], e)] as [number, number, number],
    rx: lerp(a.rx, b.rx, e),
    rz: lerp(a.rz, b.rz, e),
    scale: lerp(a.scale, b.scale, e),
    col,
    // 0 di slide diam, puncak di tengah transisi
    kick: k === 0 ? 0 : Math.sin(Math.PI * raw),
  };
};

const Scene: React.FC<{ starts: number[]; T: number }> = ({ starts, T }) => {
  const frame = useCurrentFrame();
  const tex = useMemo(glowTexture, []);
  const geo = useMemo(build, []);
  const stars = useMemo(buildStars, []);
  const pose = poseAt(frame, starts, T);

  const spin = frame * 0.0042 + pose.kick * 0.35;
  const scale = pose.scale * (1 + frame * 0.0003 + pose.kick * 0.22);
  const tint = new THREE.Color("#FFFFFF").lerp(pose.col, 0.42);

  return (
    <>
      <group scale={1 + pose.kick * 0.18} rotation={[0, frame * 0.0006, 0]}>
        <points geometry={stars}>
          <pointsMaterial size={0.34} map={tex} transparent depthWrite={false} color="#FFFFFF" opacity={0.85} />
        </points>
      </group>
      {/* awan nebula: warna ikut aksen slide */}
      {[
        { p: [-6, 5, -10], s: 22, mix: 0.0, o: 0.2 },
        { p: [7, -7, -12], s: 26, mix: 1.0, o: 0.16 },
        { p: [-4, -12, -8], s: 20, mix: 0.5, o: 0.18 },
      ].map((n, i) => (
        <sprite key={i} position={n.p as [number, number, number]} scale={[n.s, n.s, 1]}>
          <spriteMaterial
            map={tex}
            color={new THREE.Color(C.violet).lerp(pose.col, n.mix)}
            transparent
            opacity={n.o + pose.kick * 0.1}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
      <group position={pose.p} rotation={[pose.rx, 0, pose.rz + Math.sin(frame * 0.01) * 0.04]} scale={scale}>
        <group rotation={[0, spin, 0]}>
          <points geometry={geo}>
            <pointsMaterial
              size={0.085}
              map={tex}
              vertexColors
              color={tint}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              opacity={0.95}
            />
          </points>
        </group>
        <sprite scale={[4.6 + pose.kick * 1.4, 4.6 + pose.kick * 1.4, 1]}>
          <spriteMaterial map={tex} color={new THREE.Color("#FFFFFF").lerp(pose.col, 0.55)} transparent opacity={0.55 + pose.kick * 0.2} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
    </>
  );
};

/** Galaksi berputar sebagai latar tetap; pose & warnanya berganti per slide (lihat SLIDE_THEME). */
export const Galaxy: React.FC<{ starts: number[]; T: number }> = ({ starts, T }) => {
  const top = 0.7;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 11], fov: 52 }} style={{ position: "absolute", inset: 0 }}>
        <Scene starts={starts} T={T} />
      </ThreeCanvas>
      {/* peredam atas/bawah supaya teks dan HUD tetap terbaca */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(3,4,11,${top}) 0%, rgba(3,4,11,0.4) 24%, rgba(3,4,11,0.05) 40%, rgba(3,4,11,0.05) 78%, rgba(3,4,11,0.55) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
