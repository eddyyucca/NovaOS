import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, random, useCurrentFrame, Easing } from "remotion";
import { C } from "../theme";

// Bentuk logo Fluxa (dari <symbol id="mark"> di situs). Koordinat SVG: y ke bawah.
type Tri = { pts: [number, number][]; cyan: boolean };
const TRIS: Tri[] = [
  { pts: [[0, 0], [-24, -34], [0, -100]], cyan: true },
  { pts: [[0, 0], [32, -24.5], [96, 0]], cyan: true },
  { pts: [[0, 0], [0, -100], [24, -34]], cyan: false },
  { pts: [[0, 0], [96, 0], [32, 24.5]], cyan: false },
  { pts: [[0, 0], [24, 34], [0, 100]], cyan: false },
  { pts: [[0, 0], [0, 100], [-24, 34]], cyan: false },
  { pts: [[0, 0], [-32.5, 24.5], [-96, 0]], cyan: false },
  { pts: [[0, 0], [-96, 0], [-32.5, -24.5]], cyan: false },
];

const makeGeometry = (t: Tri): THREE.ExtrudeGeometry => {
  const shape = new THREE.Shape();
  t.pts.forEach(([x, y], i) => {
    // y dibalik: SVG y ke bawah, three.js y ke atas. Skala 100 -> 1 unit.
    if (i === 0) shape.moveTo(x / 100, -y / 100);
    else shape.lineTo(x / 100, -y / 100);
  });
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.08);
  return g;
};

const centroid = (t: Tri): [number, number] => [
  t.pts.reduce((a, p) => a + p[0], 0) / 300,
  -t.pts.reduce((a, p) => a + p[1], 0) / 300,
];

const glowTex = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.3, "rgba(255,255,255,0.5)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

/** Sinar memancar dari pusat, memudar ke tepi (tidak ada tepi keras di dalam kanvas). */
const rayTex = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.translate(256, 256);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 0.035 + 0.05 * random(`rw${i}`);
    g.save();
    g.rotate(a);
    const grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, "rgba(255,255,255,0.9)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(256, -256 * Math.tan(w));
    g.lineTo(256, 256 * Math.tan(w));
    g.closePath();
    g.fill();
    g.restore();
  }
  g.globalCompositeOperation = "destination-in";
  const m = g.createRadialGradient(0, 0, 0, 0, 0, 256);
  m.addColorStop(0, "rgba(0,0,0,1)");
  m.addColorStop(0.55, "rgba(0,0,0,0.6)");
  m.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = m;
  g.fillRect(-256, -256, 512, 512);
  return new THREE.CanvasTexture(c);
};

const sparkleGeo = (seed: string, n: number, rMin: number, rMax: number): THREE.BufferGeometry => {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const pal = [new THREE.Color(C.cyan), new THREE.Color("#FFFFFF"), new THREE.Color(C.violet)];
  for (let i = 0; i < n; i++) {
    const u = random(`${seed}u${i}`) * 2 - 1;
    const a = random(`${seed}a${i}`) * Math.PI * 2;
    const r = rMin + random(`${seed}r${i}`) * (rMax - rMin);
    const q = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * q * r, u * r * 0.75, Math.sin(a) * q * r * 0.6], i * 3);
    const c = pal[Math.floor(random(`${seed}c${i}`) * 3)];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};

const OrbitRing: React.FC<{ r: number; tilt: [number, number, number]; speed: number; color: string; tex: THREE.Texture; frame: number }> = ({
  r,
  tilt,
  speed,
  color,
  tex,
  frame,
}) => (
  <group rotation={tilt}>
    <mesh>
      <torusGeometry args={[r, 0.007, 8, 160]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
    <group rotation={[0, 0, frame * speed]}>
      <sprite position={[r, 0, 0]} scale={[0.38, 0.38, 1]}>
        <spriteMaterial map={tex} color={color} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <mesh position={[r, 0, 0]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  </group>
);

/** Lapisan efek di belakang dan di sekitar logo: halo, sinar berputar, cincin orbit, percikan, gelombang kejut. */
const LogoFx: React.FC<{ frame: number }> = ({ frame }) => {
  const tex = useMemo(glowTex, []);
  const rays = useMemo(rayTex, []);
  const sparkA = useMemo(() => sparkleGeo("spa", 150, 1.2, 1.7), []);
  const sparkB = useMemo(() => sparkleGeo("spb", 110, 0.95, 1.5), []);
  const breathe = 0.5 + 0.5 * Math.sin(frame * 0.06);
  const t = (frame % 84) / 84;
  const wave = 0.55 + t * 1.15; // maks ~1,7: tetap di dalam kanvas
  return (
    <>
      <sprite position={[0, 0, -0.5]} scale={[3.4 + breathe * 0.2, 3.4 + breathe * 0.2, 1]}>
        <spriteMaterial map={tex} color={C.violet} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite position={[0, 0, -0.4]} scale={[2.8 + breathe * 0.25, 2.8 + breathe * 0.25, 1]}>
        <spriteMaterial map={tex} color={C.cyan} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <mesh position={[0, 0, -0.35]} rotation={[0, 0, frame * 0.004]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial map={rays} color={C.cyan} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, -0.3]} rotation={[0, 0, -frame * 0.0065]}>
        <planeGeometry args={[2.8, 2.8]} />
        <meshBasicMaterial map={rays} color={C.violet} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, -0.2]} scale={[wave, wave, 1]}>
        <ringGeometry args={[0.97, 1, 128]} />
        <meshBasicMaterial color={C.cyan} transparent opacity={Math.pow(1 - t, 2) * 0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <OrbitRing r={1.5} tilt={[1.15, 0.35, 0]} speed={0.045} color={C.cyan} tex={tex} frame={frame} />
      <OrbitRing r={1.72} tilt={[-0.95, -0.5, 0.4]} speed={-0.032} color={C.violet} tex={tex} frame={frame} />
      <group rotation={[0.2, frame * 0.0075, 0]}>
        <points geometry={sparkA}>
          <pointsMaterial size={0.075} map={tex} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.95} />
        </points>
      </group>
      <group rotation={[-0.3, -frame * 0.0115, 0.2]}>
        <points geometry={sparkB}>
          <pointsMaterial size={0.055} map={tex} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.85} />
        </points>
      </group>
      {/* kilau bergerak: cahaya putih mengitari logo sehingga tepi logam berkilat */}
      <pointLight position={[Math.sin(frame * 0.05) * 2.6, Math.cos(frame * 0.035) * 1.8, 2.4]} intensity={55} color="#FFFFFF" />
    </>
  );
};

type MarkProps = {
  /** frame awal animasi menyatu */
  assembleAt?: number;
  /** lama animasi menyatu (frame); 0 = langsung utuh */
  assembleDur?: number;
  /** kecepatan putar sumbu Y */
  spin?: number;
  /** offset fase putaran (radian) */
  phase?: number;
  scale?: number;
  /** efek tambahan: halo, sinar, cincin orbit, percikan, tepi bercahaya, kilau bergerak */
  fx?: boolean;
};

export const Mark3D: React.FC<MarkProps> = ({
  assembleAt = 0,
  assembleDur = 60,
  spin = 0.02,
  phase = 0,
  scale = 1,
  fx = false,
}) => {
  const frame = useCurrentFrame();
  const geos = useMemo(() => TRIS.map(makeGeometry), []);
  const edges = useMemo(() => geos.map((g) => new THREE.EdgesGeometry(g, 25)), [geos]);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);

  const cyanMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: C.cyan,
        emissive: C.cyan,
        emissiveIntensity: 0.55,
        metalness: 0.35,
        roughness: 0.22,
      }),
    [],
  );
  const whiteMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: C.white,
        emissive: "#5B6BFF",
        emissiveIntensity: 0.1,
        metalness: 0.55,
        roughness: 0.25,
      }),
    [],
  );

  if (fx) {
    cyanMat.emissiveIntensity = 0.6 + 0.3 * Math.sin(frame * 0.09);
    whiteMat.emissiveIntensity = 0.16 + 0.12 * Math.sin(frame * 0.09 + 1);
  }

  // Selalu menghadap depan dengan ayunan lembut (maks ~35 derajat), supaya tidak terlihat dari samping.
  const rotY = phase + Math.sin(frame * spin) * 0.6;
  const rotX = Math.sin(frame * spin * 0.7) * 0.14;
  const floatY = Math.sin(frame * 0.05) * 0.04;

  return (
    <>
      {fx && <LogoFx frame={frame} />}
      <group rotation={[rotX, rotY, 0]} position={[0, floatY, 0]} scale={scale}>
        {TRIS.map((t, i) => {
          const [cx, cy] = centroid(t);
          const p =
            assembleDur === 0
              ? 1
              : interpolate(frame, [assembleAt + i * 3, assembleAt + i * 3 + assembleDur], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                });
          const inv = 1 - p;
          const dir = new THREE.Vector2(cx, cy);
          if (dir.lengthSq() < 1e-6) dir.set(random(`d${i}`) - 0.5, random(`e${i}`) - 0.5);
          dir.normalize();
          const far = 4.2;
          return (
            <group
              key={i}
              position={[dir.x * far * inv, dir.y * far * inv, (random(`z${i}`) * 2 - 1) * 3 * inv]}
              rotation={[
                (random(`rx${i}`) - 0.5) * 6 * inv,
                (random(`ry${i}`) - 0.5) * 6 * inv,
                (random(`rz${i}`) - 0.5) * 6 * inv,
              ]}
            >
              <mesh geometry={geos[i]} material={t.cyan ? cyanMat : whiteMat} />
              {fx && (
                <lineSegments geometry={edges[i]}>
                  <lineBasicMaterial color="#BFF3FF" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
                </lineSegments>
              )}
            </group>
          );
        })}
      </group>
    </>
  );
};

/** Kanvas 3D siap pakai: logo + pencahayaan brand. Atur ukuran & posisi lewat prop. */
export const Logo3D: React.FC<
  MarkProps & { size: number; style?: React.CSSProperties; camZ?: number }
> = ({ size, style, camZ = 4.6, ...mark }) => (
  <ThreeCanvas
    width={size}
    height={size}
    style={{ position: "absolute", ...style }}
    camera={{ position: [0, 0, camZ], fov: 38 }}
  >
    <ambientLight intensity={0.55} />
    <directionalLight position={[3, 4, 5]} intensity={2.4} />
    <pointLight position={[-4, 2, 3]} intensity={70} color={C.cyan} />
    <pointLight position={[4, -3, 2]} intensity={55} color={C.violet} />
    <Mark3D {...mark} />
  </ThreeCanvas>
);
