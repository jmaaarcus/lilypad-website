import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useRef } from "react";
import type { Group } from "three";

type SceneProps = {
  progress: MotionValue<number>;
  animate: boolean;
  active: boolean;
};

// The yellow pencil on the project notebook, now resting over the Mac window.
const PARTS = [
  { name: "paint", top: 0.144, bottom: 0.144, length: 2.84, y: 0, color: "#ffb51b" },
  { name: "ferrule", top: 0.148, bottom: 0.148, length: 0.162, y: 1.36, color: "#dde0dd" },
  { name: "eraser", top: 0.14, bottom: 0.14, length: 0.239, y: 1.56, color: "#ff775b" },
  { name: "wood", top: 0.146, bottom: 0.04, length: 0.38, y: -1.61, color: "#fce4bc" },
  { name: "graphite", top: 0.046, bottom: 0, length: 0.145, y: -1.858, color: "#252527" },
];

function Pencil({ animate, progress }: Pick<SceneProps, "animate" | "progress">) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || !animate) return;
    const pencil = ref.current;
    const t = clock.elapsedTime;
    const scroll = progress.get();
    pencil.position.y = -0.33 + Math.sin(t * 1.5) * 0.06 + scroll * 0.4;
    pencil.rotation.z = -0.46 + Math.cos(t * 1.15) * 0.045 - scroll * 0.62;
    pencil.rotation.x = 0.15 + scroll * 0.8;
  });
  return (
    <group ref={ref} position={[1.67, -0.33, 0]} rotation={[0.15, 0, -0.46]} scale={0.76}>
      {PARTS.map(({ name, y, top, bottom, length, color }) => (
        <mesh key={name} position={[0, y, 0]}>
          <cylinderGeometry args={[top, bottom, length, 32]} />
          <meshStandardMaterial color={color} roughness={0.58} />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroScene({ progress, animate, active }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.4], fov: 34 }}
      dpr={[1, 1.7]}
      frameloop={active ? (animate ? "always" : "demand") : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <hemisphereLight args={["#fffaff", "#ffdfb2", 1.65]} />
      <directionalLight position={[-4, 7, 4]} intensity={2.12} />
      <directionalLight position={[2, 3, -4]} intensity={2.12} />
      <Pencil progress={progress} animate={animate} />
    </Canvas>
  );
}
