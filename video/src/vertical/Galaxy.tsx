import { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C } from "../theme";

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

const Scene: React.FC<{ pulse: number }> = ({ pulse }) => {
  const frame = useCurrentFrame();
  const tex = useMemo(glowTexture, []);
  const geo = useMemo(build, []);
  const stars = useMemo(buildStars, []);

  const spin = frame * 0.0042 + pulse * 0.12;
  const scale = 1 + frame * 0.00035 + pulse * 0.07;

  return (
    <>
      <points geometry={stars}>
        <pointsMaterial size={0.34} map={tex} transparent depthWrite={false} color="#FFFFFF" opacity={0.85} />
      </points>
      {/* awan nebula */}
      {[
        { p: [-6, 5, -10], s: 22, c: C.violet, o: 0.2 },
        { p: [7, -7, -12], s: 26, c: C.cyan, o: 0.14 },
        { p: [-4, -12, -8], s: 20, c: "#4B3AA8", o: 0.16 },
      ].map((n, i) => (
        <sprite key={i} position={n.p as [number, number, number]} scale={[n.s, n.s, 1]}>
          <spriteMaterial map={tex} color={n.c} transparent opacity={n.o} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
      <group position={[1.2, 3.0, -3]} rotation={[1.08, 0, -0.3 + Math.sin(frame * 0.01) * 0.04]} scale={scale}>
        <group rotation={[0, spin, 0]}>
          <points geometry={geo}>
            <pointsMaterial
              size={0.085}
              map={tex}
              vertexColors
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              opacity={0.95 + pulse * 0.05}
            />
          </points>
        </group>
        <sprite scale={[4.6 + pulse * 0.8, 4.6 + pulse * 0.8, 1]}>
          <spriteMaterial map={tex} color="#BFEFFF" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
    </>
  );
};

/** Galaksi berputar yang menjadi latar tetap seluruh video; berdenyut tipis di tiap pergantian slide. */
export const Galaxy: React.FC<{ pulses: number[] }> = ({ pulses }) => {
  const frame = useCurrentFrame();
  const pulse = Math.min(1, pulses.reduce((a, b) => a + Math.exp(-Math.abs(frame - b) / 7), 0));
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 11], fov: 52 }} style={{ position: "absolute", inset: 0 }}>
        <Scene pulse={pulse} />
      </ThreeCanvas>
      {/* peredam di atas/bawah supaya teks tetap terbaca */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(3,4,11,0.72) 0%, rgba(3,4,11,0.38) 26%, rgba(3,4,11,0.06) 38%, rgba(3,4,11,0.1) 55%, rgba(3,4,11,0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
