"use client";

import { useCallback, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { Vector3 } from "three";

type CameraTransitionProps = {
  started: boolean;
  onComplete: () => void;
};

function CameraTransition({ started, onComplete }: CameraTransitionProps) {
  const elapsed = useRef(0);
  const completed = useRef(false);
  const from = useRef(new Vector3(7.2, 4.1, 7.4));
  const to = useRef(new Vector3(3.65, 2.55, 4.25));

  useFrame(({ camera }, delta) => {
    if (!started || completed.current) return;

    elapsed.current = Math.min(elapsed.current + delta, 2.8);

    const progress = elapsed.current / 2.8;
    const eased =
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    camera.position.lerpVectors(from.current, to.current, eased);
    camera.lookAt(0, 0.9, -0.25);

    if (progress >= 1) {
      completed.current = true;
      onComplete();
    }
  });

  return null;
}

function Room() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
      >
        <planeGeometry args={[5, 4]} />
        <meshStandardMaterial color="#b99b78" roughness={0.82} />
      </mesh>

      <mesh position={[0, 1.5, -2]} receiveShadow>
        <boxGeometry args={[5, 3, 0.12]} />
        <meshStandardMaterial color="#e9e1d5" roughness={0.92} />
      </mesh>

      <mesh position={[-2.5, 1.5, 0]} receiveShadow>
        <boxGeometry args={[0.12, 3, 4]} />
        <meshStandardMaterial color="#ded4c5" roughness={0.92} />
      </mesh>

      <mesh position={[2.5, 1.5, 0]} receiveShadow>
        <boxGeometry args={[0.12, 3, 4]} />
        <meshStandardMaterial color="#e5dccf" roughness={0.92} />
      </mesh>

      <mesh position={[0, 3.02, 0]}>
        <boxGeometry args={[5, 0.08, 4]} />
        <meshStandardMaterial color="#f5f1e9" roughness={1} />
      </mesh>

      <group position={[-2.425, 1.72, -0.15]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.65, 1.25, 0.055]} />
          <meshStandardMaterial color="#6b523d" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <boxGeometry args={[1.49, 1.09, 0.025]} />
          <meshStandardMaterial
            color="#b8d0d0"
            roughness={0.18}
            metalness={0.08}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 0, 0.055]}>
          <boxGeometry args={[0.035, 1.1, 0.025]} />
          <meshStandardMaterial color="#6b523d" />
        </mesh>
        <mesh position={[0, 0, 0.055]}>
          <boxGeometry args={[1.5, 0.035, 0.025]} />
          <meshStandardMaterial color="#6b523d" />
        </mesh>
      </group>

      <mesh position={[0, 0.08, -1.925]}>
        <boxGeometry args={[5, 0.16, 0.08]} />
        <meshStandardMaterial color="#80664d" roughness={0.7} />
      </mesh>

      <mesh position={[2.425, 0.08, 0]}>
        <boxGeometry args={[0.08, 0.16, 4]} />
        <meshStandardMaterial color="#80664d" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Desk() {
  return (
    <group position={[0, 0, -0.25]}>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.05, 0.12, 0.92]} />
        <meshStandardMaterial color="#76543b" roughness={0.48} />
      </mesh>

      {([-0.88, 0.88] as const).map((x) =>
        ([-0.34, 0.34] as const).map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.4, z]} castShadow>
            <boxGeometry args={[0.075, 0.8, 0.075]} />
            <meshStandardMaterial
              color="#343a32"
              metalness={0.35}
              roughness={0.55}
            />
          </mesh>
        )),
      )}

      <mesh position={[0.42, 0.94, -0.2]} castShadow>
        <boxGeometry args={[0.34, 0.08, 0.24]} />
        <meshStandardMaterial color="#343a32" roughness={0.4} />
      </mesh>

      <mesh position={[0.42, 1.14, -0.2]} castShadow>
        <boxGeometry args={[0.07, 0.36, 0.07]} />
        <meshStandardMaterial color="#343a32" roughness={0.4} />
      </mesh>

      <mesh position={[0.42, 1.48, -0.2]} castShadow>
        <boxGeometry args={[0.98, 0.66, 0.075]} />
        <meshStandardMaterial color="#252b28" roughness={0.35} />
      </mesh>

      <mesh position={[0.42, 1.48, -0.155]}>
        <boxGeometry args={[0.88, 0.55, 0.012]} />
        <meshStandardMaterial
          color="#263d35"
          emissive="#10251e"
          emissiveIntensity={0.35}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[-0.42, 0.91, 0.1]} rotation={[-0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.62, 0.035, 0.42]} />
        <meshStandardMaterial
          color="#9b9d98"
          metalness={0.72}
          roughness={0.28}
        />
      </mesh>

      <mesh
        position={[-0.42, 1.16, -0.085]}
        rotation={[-0.12, 0, 0]}
        castShadow
      >
        <boxGeometry args={[0.62, 0.48, 0.035]} />
        <meshStandardMaterial
          color="#303632"
          metalness={0.45}
          roughness={0.32}
        />
      </mesh>

      <mesh position={[-0.42, 1.16, -0.063]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.55, 0.405, 0.008]} />
        <meshStandardMaterial
          color="#315a48"
          emissive="#173c2b"
          emissiveIntensity={0.42}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[-0.82, 0.92, -0.22]} castShadow>
        <boxGeometry args={[0.28, 0.055, 0.2]} />
        <meshStandardMaterial color="#e8e0d3" roughness={0.9} />
      </mesh>

      <mesh position={[0.98, 0.96, 0.2]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 0.24, 24]} />
        <meshStandardMaterial color="#426b4e" roughness={0.7} />
      </mesh>

      <mesh position={[0.98, 1.12, 0.2]} castShadow>
        <sphereGeometry args={[0.11, 20, 16]} />
        <meshStandardMaterial color="#477b50" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Shelf() {
  return (
    <group position={[1.95, 0, -1.35]}>
      {([0.35, 1.05, 1.75, 2.45] as const).map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.055, 0.42]} />
          <meshStandardMaterial color="#76543b" roughness={0.62} />
        </mesh>
      ))}

      {([-0.31, 0.31] as const).map((x) => (
        <mesh key={x} position={[x, 1.4, 0]} castShadow>
          <boxGeometry args={[0.045, 2.2, 0.38]} />
          <meshStandardMaterial color="#5e4938" roughness={0.68} />
        </mesh>
      ))}

      <mesh position={[-0.16, 0.62, 0]} castShadow>
        <boxGeometry args={[0.2, 0.48, 0.25]} />
        <meshStandardMaterial color="#315c43" roughness={0.8} />
      </mesh>

      <mesh position={[0.1, 0.58, 0]} castShadow>
        <boxGeometry args={[0.22, 0.4, 0.25]} />
        <meshStandardMaterial color="#b58d68" roughness={0.8} />
      </mesh>

      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[0.42, 0.42, 0.28]} />
        <meshStandardMaterial color="#e6dfd2" roughness={0.9} />
      </mesh>

      <mesh position={[-0.12, 2.08, 0]} castShadow>
        <boxGeometry args={[0.18, 0.48, 0.25]} />
        <meshStandardMaterial color="#a47a54" roughness={0.8} />
      </mesh>

      <mesh position={[0.12, 2.08, 0]} castShadow>
        <boxGeometry args={[0.18, 0.48, 0.25]} />
        <meshStandardMaterial color="#426b4e" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Chair() {
  return (
    <group position={[0, 0, 0.95]}>
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[0.68, 0.13, 0.62]} />
        <meshStandardMaterial color="#343a32" roughness={0.82} />
      </mesh>

      <mesh position={[0, 0.98, 0.25]} castShadow>
        <boxGeometry args={[0.68, 0.82, 0.13]} />
        <meshStandardMaterial color="#343a32" roughness={0.82} />
      </mesh>

      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.5, 16]} />
        <meshStandardMaterial
          color="#565b55"
          metalness={0.5}
          roughness={0.4}
        />
      </mesh>

      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.06, 24]} />
        <meshStandardMaterial
          color="#565b55"
          metalness={0.55}
          roughness={0.45}
        />
      </mesh>
    </group>
  );
}

function WallDecor() {
  return (
    <group>
      <mesh position={[0, 2.28, -1.91]} castShadow>
        <boxGeometry args={[1.25, 0.48, 0.055]} />
        <meshStandardMaterial color="#6f563f" roughness={0.65} />
      </mesh>

      <mesh position={[0, 2.28, -1.875]}>
        <boxGeometry args={[1.13, 0.36, 0.012]} />
        <meshStandardMaterial color="#f4efe5" roughness={0.9} />
      </mesh>

      {([-1.45, 1.45] as const).map((x) => (
        <group key={x} position={[x, 2.18, -1.91]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.58, 0.045]} />
            <meshStandardMaterial color="#76543b" roughness={0.65} />
          </mesh>

          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.39, 0.49, 0.012]} />
            <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StudioScene({
  started,
  onTransitionComplete,
}: {
  started: boolean;
  onTransitionComplete: () => void;
}) {
  return (
    <>
      <color attach="background" args={["#d8d0c3"]} />
      <fog attach="fog" args={["#d8d0c3", 8, 17]} />

      <ambientLight intensity={0.8} />

      <directionalLight
        position={[-3, 6, 4]}
        intensity={2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />

      <pointLight
        position={[-1.9, 2.2, -0.2]}
        intensity={0.65}
        color="#f4d8ad"
      />

      <Room />
      <Desk />
      <Shelf />
      <Chair />
      <WallDecor />

      <Environment preset="apartment" />

      <CameraTransition
        started={started}
        onComplete={onTransitionComplete}
      />
    </>
  );
}

export default function WorkspaceScene() {
  const [started, setStarted] = useState(false);
  const [transitionComplete, setTransitionComplete] = useState(false);

  const handleTransitionComplete = useCallback(() => {
    setTransitionComplete(true);
  }, []);

  return (
    <section
      aria-label="Ruang kreatif Pajara Studio"
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        minHeight: "600px",
        overflow: "hidden",
        background: "#d8d0c3",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: started ? "blur(0px)" : "blur(5px)",
          transform: started ? "scale(1)" : "scale(1.025)",
          transition: "filter 2.8s ease, transform 2.8s ease",
        }}
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: [7.2, 4.1, 7.4],
            fov: 43,
            near: 0.1,
            far: 50,
          }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
        >
          <StudioScene
            started={started}
            onTransitionComplete={handleTransitionComplete}
          />
        </Canvas>
      </div>

      <div
        aria-hidden={started}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          color: "#ffffff",
          textAlign: "center",

          background:
            "radial-gradient(ellipse at center, rgba(13,25,19,.91) 0%, rgba(16,29,22,.84) 55%, rgba(16,25,20,.76) 100%)",

          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",

          opacity: started ? 0 : 1,
          visibility: started ? "hidden" : "visible",
          pointerEvents: started ? "none" : "auto",

          transition:
            "opacity 1s cubic-bezier(.22,1,.36,1), visibility 1s ease",
        }}
      >
        <div
          style={{
            width: "min(620px, 100%)",
            padding: "clamp(30px, 6vw, 58px) clamp(22px, 5vw, 48px)",
            border: "1px solid rgba(255,255,255,.19)",
            borderRadius: "26px",
            background: "rgba(255,255,255,.075)",
            boxShadow:
              "0 24px 80px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.12)",
          }}
        >
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: ".24em",
              textTransform: "uppercase",
              color: "#d9bd91",
            }}
          >
            Creative Design & Digital Development
          </p>

          <h1
            style={{
              margin: 0,
              fontFamily: "Georgia, serif",
              fontSize: "clamp(36px, 7vw, 70px)",
              fontWeight: 400,
              lineHeight: 1.12,
              letterSpacing: "-.045em",
              color: "#fffdf7",
              textShadow: "0 3px 24px rgba(0,0,0,.3)",
            }}
          >
            Selamat datang
            <br />
            di ruang kreatif Pajara.
          </h1>

          <p
            style={{
              maxWidth: "440px",
              margin: "22px auto 30px",
              color: "rgba(255,255,255,.86)",
              fontSize: "14px",
              lineHeight: 1.85,
            }}
          >
            Sebuah ruang untuk mengenal karya, layanan, dan perjalanan Pajara
            Studio.
          </p>

          <button
            type="button"
            onClick={() => setStarted(true)}
            disabled={started}
            style={{
              minHeight: "54px",
              padding: "0 34px",
              border: "1px solid rgba(255,255,255,.65)",
              borderRadius: "999px",
              color: "#233a2c",
              background: "#f5f0e6",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: ".04em",
              cursor: "pointer",
              boxShadow: "0 8px 28px rgba(0,0,0,.2)",
              transition: "background .25s ease, transform .25s ease",
            }}
          >
            Gas Jelajahi
          </button>

          <p
            style={{
              margin: "22px 0 0",
              color: "rgba(255,255,255,.65)",
              fontSize: "10px",
              letterSpacing: ".2em",
              textTransform: "uppercase",
            }}
          >
            Berakar di Tanah Pasundan
          </p>
        </div>
      </div>
    </section>
  );
}
