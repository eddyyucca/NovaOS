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
};

export const Mark3D: React.FC<MarkProps> = ({
  assembleAt = 0,
  assembleDur = 60,
  spin = 0.02,
  phase = 0,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const geos = useMemo(() => TRIS.map(makeGeometry), []);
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

  // Selalu menghadap depan dengan ayunan lembut (maks ~35 derajat), supaya tidak terlihat dari samping.
  const rotY = phase + Math.sin(frame * spin) * 0.6;
  const rotX = Math.sin(frame * spin * 0.7) * 0.14;
  const floatY = Math.sin(frame * 0.05) * 0.04;

  return (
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
          <mesh
            key={i}
            geometry={geos[i]}
            material={t.cyan ? cyanMat : whiteMat}
            position={[dir.x * far * inv, dir.y * far * inv, (random(`z${i}`) * 2 - 1) * 3 * inv]}
            rotation={[
              (random(`rx${i}`) - 0.5) * 6 * inv,
              (random(`ry${i}`) - 0.5) * 6 * inv,
              (random(`rz${i}`) - 0.5) * 6 * inv,
            ]}
          />
        );
      })}
    </group>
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
