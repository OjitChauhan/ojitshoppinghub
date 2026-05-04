/**
 * HeroBackground3D.jsx
 * Animated React Three Fiber background for the Home page.
 * Features: floating glowing orbs, rotating torus knot, drifting particles.
 * Adapts colors to dark/light mode.
 */
import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial, Float, MeshDistortMaterial, Sphere, Text, ContactShadows, SpotLight, Environment } from "@react-three/drei";

/* ── Detect dark mode reactively ── */
function useDarkMode() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setDark(document.documentElement.classList.contains("dark"))
    );
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

/* ── Floating particle field ── */
function StarField({ count = 900, dark }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 22;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 22;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.x += dt * 0.03;
      ref.current.rotation.y += dt * 0.05;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={dark ? "#ef4444" : "#EC4899"}
        size={0.055}
        sizeAttenuation
        depthWrite={false}
        opacity={dark ? 0.65 : 0.45}
      />
    </Points>
  );
}

/* ── Showroom Stage & 3D Text ── */
function ShowroomStage({ dark }) {
  return (
    <group position={[0, -2.5, 0]}>
      {/* Main Stage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[12, 128]} />
        <meshStandardMaterial 
          color={dark ? "#050505" : "#e5e5e5"} 
          roughness={0.15} 
          metalness={0.9} 
        />
      </mesh>

      {/* Stage Pedestal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
        <cylinderGeometry args={[5, 5.5, 0.4, 64]} />
        <meshStandardMaterial 
          color={dark ? "#111111" : "#ffffff"} 
          roughness={0.3} 
          metalness={0.5} 
        />
      </mesh>

      {/* Glow under pedestal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[6.5, 64]} />
        <meshBasicMaterial 
          color={dark ? "#ef4444" : "#F9A8D4"} 
          transparent 
          opacity={0.3} 
        />
      </mesh>

      <ContactShadows position={[0, 0.41, 0]} opacity={0.6} scale={15} blur={2.5} far={4} />

      {/* 3D Text */}
      <Float speed={2} rotationIntensity={0.1} floatIntensity={0.3}>
        <Text
          position={[0, 2.5, 0]}
          fontSize={1.8}
          font="https://fonts.gstatic.com/s/poppins/v20/pxiByp8kv8JHgFVrLGT9Z1xlFQ.woff"
          fontWeight={900}
          letterSpacing={0.05}
          color={dark ? "#ffffff" : "#111111"}
          anchorX="center"
          anchorY="middle"
        >
          SHOPPING HUB
          <meshStandardMaterial 
            color={dark ? "#ffffff" : "#111111"} 
            roughness={0.1} 
            metalness={0.8} 
            emissive={dark ? "#ef4444" : "#F9A8D4"}
            emissiveIntensity={0.1}
          />
        </Text>
      </Float>
    </group>
  );
}

/* ── Glowing orb ── */
function GlowOrb({ position, color, speed = 1, distort = 0.4, radius = 1.2 }) {
  return (
    <Float speed={speed} rotationIntensity={0.5} floatIntensity={1.8}>
      <Sphere args={[radius, 64, 64]} position={position}>
        <MeshDistortMaterial
          color={color}
          attach="material"
          distort={distort}
          speed={3}
          roughness={0}
          metalness={0.2}
          transparent
          opacity={0.18}
        />
      </Sphere>
    </Float>
  );
}

/* ── Camera drift ── */
function CameraDrift() {
  const { camera } = useThree();
  useFrame(({ clock }) => {
    camera.position.x = Math.sin(clock.elapsedTime * 0.12) * 1.5;
    camera.position.y = Math.cos(clock.elapsedTime * 0.09) * 0.5 + 1;
    camera.lookAt(0, -0.5, 0);
  });
  return null;
}

/* ── Scene ── */
function Scene({ dark }) {
  const bg = dark ? "#0A0A0B" : "#FFFFFF";
  return (
    <>
      <color attach="background" args={[bg]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[6, 6, 6]}   color={dark ? "#ef4444" : "#F9A8D4"} intensity={3} />
      <pointLight position={[-6, -4, -6]} color={dark ? "#be123c" : "#F472B6"} intensity={2} />
      
      {/* Showroom Spotlights */}
      <SpotLight position={[0, 10, 5]} angle={0.5} penumbra={0.5} intensity={4} color="#ffffff" castShadow />
      <SpotLight position={[-5, 8, -5]} angle={0.4} penumbra={0.8} intensity={3} color={dark ? "#ef4444" : "#F9A8D4"} />

      <StarField count={800} dark={dark} />

      <ShowroomStage dark={dark} />

      {/* Orbs */}
      <GlowOrb position={[-5, 1, -4]} color={dark ? "#ef4444" : "#F9A8D4"} speed={1.2} distort={0.5} radius={1.2} />
      <GlowOrb position={[ 6, 0, -5]} color={dark ? "#be123c" : "#F472B6"} speed={0.8} distort={0.35} radius={1.0} />

      <Environment preset="city" />
      <CameraDrift />
    </>
  );
}

/* ── Exported component ── */
const HeroBackground3D = () => {
  const dark = useDarkMode();
  return (
    <div className="absolute inset-0 -z-10 w-full h-full pointer-events-none" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false }}
        style={{ width: "100%", height: "100%" }}
      >
        <Scene dark={dark} />
      </Canvas>
    </div>
  );
};

export default HeroBackground3D;
