import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Html, Sparkles } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { rooms } from "../data/portfolio";

const DOOR_GAP = 12.4;
const DOOR_START_Z = 2.4;
const ENTRANCE_Z = 11.2;
const CORRIDOR_LIGHT_GAP = 6.2;

function Guide({ cameraZ }) {
  const group = useRef();

  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.getElapsedTime();
    group.current.position.z = cameraZ.current - 4.45;
    group.current.position.x = 1.08 + Math.sin(time * 0.55) * 0.12;
    group.current.position.y = -0.64 + Math.sin(time * 1.2) * 0.04;
    group.current.rotation.y = -0.14 + Math.sin(time * 0.32) * 0.1;
  });

  return (
    <group ref={group} scale={1.05}>
      <pointLight color="#f8b176" intensity={2.8} distance={4.2} />
      <mesh position={[0, 0.35, -0.15]}>
        <circleGeometry args={[0.7, 32]} />
        <meshBasicMaterial
          color="#e6a66f"
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, 0.93, 0]}>
        <sphereGeometry args={[0.23, 24, 24]} />
        <meshStandardMaterial color="#e9c0a1" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.04, -0.025]} scale={[1.1, 0.85, 1.08]}>
        <sphereGeometry args={[0.245, 24, 24]} />
        <meshStandardMaterial color="#211817" roughness={0.75} />
      </mesh>
      <mesh position={[-0.1, 1.085, 0.19]}>
        <sphereGeometry args={[0.024, 12, 12]} />
        <meshBasicMaterial color="#17120f" />
      </mesh>
      <mesh position={[0.09, 1.085, 0.19]}>
        <sphereGeometry args={[0.024, 12, 12]} />
        <meshBasicMaterial color="#17120f" />
      </mesh>
      <mesh position={[0, 0.98, 0.22]} rotation={[0, 0, 0.06]}>
        <torusGeometry args={[0.042, 0.008, 8, 16, Math.PI]} />
        <meshBasicMaterial color="#925544" />
      </mesh>
      <mesh position={[0, 0.31, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.48, 1.12, 24, 1, true]} />
        <meshStandardMaterial color="#b85c3d" roughness={0.85} />
      </mesh>
      <mesh position={[-0.48, 0.55, 0]} rotation={[0, 0, -0.55]}>
        <capsuleGeometry args={[0.05, 0.68, 8, 16]} />
        <meshStandardMaterial color="#e9c0a1" roughness={0.7} />
      </mesh>
      <mesh position={[0.48, 0.52, 0]} rotation={[0, 0, 0.62]}>
        <capsuleGeometry args={[0.05, 0.68, 8, 16]} />
        <meshStandardMaterial color="#e9c0a1" roughness={0.7} />
      </mesh>
      <mesh position={[-0.16, -0.33, 0.09]}>
        <capsuleGeometry args={[0.045, 0.38, 8, 16]} />
        <meshStandardMaterial color="#3a302d" />
      </mesh>
      <mesh position={[0.16, -0.33, 0.09]}>
        <capsuleGeometry args={[0.045, 0.38, 8, 16]} />
        <meshStandardMaterial color="#3a302d" />
      </mesh>
      <Float speed={2} rotationIntensity={0.18} floatIntensity={0.25}>
        <Sparkles
          count={18}
          scale={[1.9, 2.2, 1.2]}
          size={2.2}
          speed={0.28}
          color="#f1c58d"
          opacity={0.65}
        />
      </Float>
    </group>
  );
}

function EntranceDoors({ entered, onEnter }) {
  const leftPivot = useRef();
  const rightPivot = useRef();
  const portalGlow = useRef();

  useFrame((_, delta) => {
    const target = entered ? 1.34 : 0;
    if (leftPivot.current) {
      leftPivot.current.rotation.y = THREE.MathUtils.damp(
        leftPivot.current.rotation.y,
        target,
        3.4,
        delta,
      );
    }
    if (rightPivot.current) {
      rightPivot.current.rotation.y = THREE.MathUtils.damp(
        rightPivot.current.rotation.y,
        -target,
        3.4,
        delta,
      );
    }
    if (portalGlow.current) {
      portalGlow.current.material.opacity = THREE.MathUtils.damp(
        portalGlow.current.material.opacity,
        entered ? 0.42 : 0.14,
        3,
        delta,
      );
    }
  });

  const panel = (side) => (
    <group
      ref={side === "left" ? leftPivot : rightPivot}
      position={[side === "left" ? -2.05 : 2.05, -0.12, ENTRANCE_Z]}
    >
      <mesh
        position={[side === "left" ? 1.025 : -1.025, 0, 0]}
        onClick={(event) => {
          event.stopPropagation();
          if (!entered) onEnter();
        }}
        onPointerEnter={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerLeave={() => {
          document.body.style.cursor = "default";
        }}
      >
        <boxGeometry args={[2.05, 3.22, 0.16]} />
        <meshStandardMaterial color="#4a3127" roughness={0.66} metalness={0.08} />
      </mesh>
      <mesh
        position={[side === "left" ? 1.025 : -1.025, 0.28, 0.094]}
        scale={[1.35, 1.0, 1]}
      >
        <planeGeometry args={[1.02, 1.64]} />
        <meshStandardMaterial color="#6b4836" roughness={0.72} />
      </mesh>
      <mesh position={[side === "left" ? 1.025 : -1.025, 1.34, 0.105]}>
        <planeGeometry args={[1.26, 0.34]} />
        <meshStandardMaterial
          color="#d4a36a"
          emissive="#f4c68f"
          emissiveIntensity={0.22}
          roughness={0.35}
          metalness={0.34}
        />
      </mesh>
      <mesh
        position={[side === "left" ? 1.72 : -1.72, -0.02, 0.14]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.09, 0.018, 12, 30]} />
        <meshStandardMaterial color="#e5c17e" metalness={0.82} roughness={0.2} />
      </mesh>
      <Html
        center
        transform
        distanceFactor={8}
        position={[side === "left" ? 1.025 : -1.025, 1.34, 0.12]}
        style={{ pointerEvents: "none" }}
      >
        <div className="entrance-door-mark">
          <span>XU YAO</span>
          <em>{side === "left" ? "个人作品集" : "2026 EDITION"}</em>
        </div>
      </Html>
    </group>
  );

  return (
    <group>
      <mesh position={[0, 1.42, ENTRANCE_Z - 0.13]}>
        <boxGeometry args={[4.42, 0.2, 0.24]} />
        <meshStandardMaterial
          color="#a36f47"
          emissive="#d7a069"
          emissiveIntensity={0.08}
          metalness={0.2}
          roughness={0.46}
        />
      </mesh>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, -0.12, ENTRANCE_Z - 0.12]}>
          <boxGeometry args={[0.2, 3.45, 0.24]} />
          <meshStandardMaterial color="#38261f" roughness={0.62} />
        </mesh>
      ))}
      {panel("left")}
      {panel("right")}
      <mesh ref={portalGlow} position={[0, -0.12, ENTRANCE_Z - 0.25]}>
        <planeGeometry args={[3.65, 2.9]} />
        <meshBasicMaterial
          color="#f0ad70"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function Door({ room, index, entered, onOpen, onHover, focused, opening }) {
  const [hovered, setHovered] = useState(false);
  const panel = useRef();
  const glow = useRef();
  const side = index % 2 === 0 ? "left" : "right";
  const x = side === "left" ? -3.35 : 3.35;
  const yaw = side === "left" ? Math.PI / 2 : -Math.PI / 2;
  const z = DOOR_START_Z - index * DOOR_GAP;

  useFrame((_, delta) => {
    if (!panel.current || !glow.current) return;
    const targetOpen = opening ? -1.16 : hovered || focused ? -0.31 : 0;
    panel.current.rotation.y = THREE.MathUtils.damp(
      panel.current.rotation.y,
      targetOpen,
      7,
      delta,
    );
    const targetOpacity = opening ? 0.82 : hovered || focused ? 0.5 : 0.12;
    glow.current.material.opacity = THREE.MathUtils.damp(
      glow.current.material.opacity,
      targetOpacity,
      7,
      delta,
    );
  });

  const handleEnter = () => {
    setHovered(true);
    onHover(index);
    document.body.style.cursor = "pointer";
  };

  const handleLeave = () => {
    setHovered(false);
    onHover(null);
    document.body.style.cursor = "default";
  };

  return (
    <group position={[x, -0.18, z]} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0, -0.075]}>
        <boxGeometry args={[2.72, 3.18, 0.11]} />
        <meshStandardMaterial color="#2a231f" roughness={0.65} metalness={0.12} />
      </mesh>
      <mesh position={[0, 1.46, 0.01]}>
        <boxGeometry args={[2.5, 0.13, 0.13]} />
        <meshStandardMaterial color={room.palette.accent} emissive={room.palette.glow} emissiveIntensity={0.18} />
      </mesh>
      <group ref={panel} position={[-1.13, 0, 0.035]}>
        <mesh
          position={[1.13, 0, 0]}
          onClick={(event) => {
            event.stopPropagation();
            if (entered) onOpen(index);
          }}
          onPointerEnter={handleEnter}
          onPointerLeave={handleLeave}
        >
          <boxGeometry args={[2.24, 2.9, 0.13]} />
          <meshStandardMaterial
            color={room.palette.accent}
            emissive={room.palette.glow}
            emissiveIntensity={opening ? 0.8 : hovered || focused ? 0.5 : 0.14}
            roughness={0.75}
          />
        </mesh>
        <mesh position={[1.13, 0.56, 0.079]}>
          <planeGeometry args={[1.48, 1.02]} />
          <meshStandardMaterial
            color={room.palette.bg}
            roughness={0.95}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh position={[1.84, -0.02, 0.11]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#d7af70" metalness={0.8} roughness={0.18} />
        </mesh>
        <Html
          center
          transform
          occlude={false}
          distanceFactor={7.6}
          position={[1.13, 0.61, 0.16]}
          style={{ pointerEvents: "none" }}
        >
          <div className="door-wordmark" style={{ "--door-accent": room.palette.accent }}>
            <span>{room.number}</span>
            <strong>{room.title}</strong>
            <em>{room.theme}</em>
          </div>
        </Html>
        <mesh position={[1.13, -0.72, 0.09]}>
          <planeGeometry args={[1.18, 0.01]} />
          <meshBasicMaterial color="#f1c890" transparent opacity={0.42} />
        </mesh>
      </group>
      <mesh ref={glow} position={[0, 0, 0.17]}>
        <planeGeometry args={[2.9, 3.4]} />
        <meshBasicMaterial
          color={room.palette.glow}
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -1.48, 0.11]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.7, 0.5]} />
        <meshBasicMaterial color={room.palette.glow} transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

function Corridor({ navigation, entered, focusIndex, openingIndex, onOpen, onHover, onEnter }) {
  const { camera } = useThree();
  const cameraZ = useRef(18);
  const corridorShell = useRef();
  const corridorDust = useRef();
  const lightRun = useRef();
  const lookTarget = useRef(new THREE.Vector3(0, 0.1, -8));
  const currentLook = useRef(new THREE.Vector3(0, 0.1, -8));
  const started = useRef(false);

  useFrame((state, delta) => {
    const progress = entered ? navigation.current.progress : 0;
    const defaultZ = entered ? 9.1 - progress * DOOR_GAP : 18;
    const doorZ =
      openingIndex === null || openingIndex === undefined
        ? null
        : DOOR_START_Z - openingIndex * DOOR_GAP;
    const desiredZ =
      doorZ === null ? defaultZ : Math.min(defaultZ, doorZ + 3.15);
    const desiredX =
      doorZ === null
        ? entered
          ? state.pointer.x * 0.22
          : state.pointer.x * 0.08
        : (openingIndex % 2 === 0 ? -1 : 1) * 1.78;

    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 2.7, delta);
    cameraZ.current = camera.position.z;

    const mouseY = state.pointer.y;
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      desiredX,
      4,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      0.12 + (entered ? -mouseY * 0.08 : -mouseY * 0.035),
      4,
      delta,
    );

    if (corridorShell.current) {
      corridorShell.current.position.z = camera.position.z - 76;
    }
    if (corridorDust.current) {
      corridorDust.current.position.z = camera.position.z - 38;
    }
    if (lightRun.current) {
      lightRun.current.position.z =
        camera.position.z - Math.floor(camera.position.z / CORRIDOR_LIGHT_GAP) * CORRIDOR_LIGHT_GAP;
    }

    const activeIndex = doorZ === null ? focusIndex ?? 0 : openingIndex;
    const side = activeIndex % 2 === 0 ? -1 : 1;
    const targetLookZ = doorZ === null ? camera.position.z - 8.5 : doorZ;
    lookTarget.current.set(doorZ === null ? side * 0.72 : side * 2.85, 0.03, targetLookZ);
    currentLook.current.lerp(lookTarget.current, 1 - Math.exp(-2.2 * delta));
    camera.lookAt(currentLook.current);

    if (!started.current) {
      camera.rotation.z = Math.sin(state.clock.elapsedTime * 0.16) * 0.004;
      started.current = true;
    }
  });

  return (
    <>
      <color attach="background" args={["#171310"]} />
      <fog attach="fog" args={["#171310", 13, 62]} />
      <ambientLight intensity={0.78} color="#d8c3af" />
      <directionalLight position={[-4, 7, 8]} intensity={1.2} color="#f2c08e" />
      <pointLight position={[0, 2.2, 3]} intensity={12} distance={14} color="#d79a63" />
      <pointLight position={[0, 1.3, -55]} intensity={7} distance={30} color="#c8734f" />

      <group ref={corridorShell}>
        <mesh position={[0, -1.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.6, 190]} />
          <meshStandardMaterial color="#392d27" roughness={0.86} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.2, 190]} />
          <meshStandardMaterial color="#1e1916" roughness={0.92} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 3.77, 0.03, 0]}
            rotation={[0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <planeGeometry args={[190, 3.35]} />
            <meshStandardMaterial color="#2c2420" roughness={0.9} />
          </mesh>
        ))}
      </group>
      <group ref={lightRun}>
        {Array.from({ length: 32 }, (_, index) => (
          <group key={index}>
            <mesh position={[0, -1.51, 7 - index * CORRIDOR_LIGHT_GAP]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.035, 3.1]} />
              <meshBasicMaterial color="#9a6e4b" transparent opacity={0.28} />
            </mesh>
            <pointLight
              position={[index % 2 ? -1.9 : 1.9, 0.85, 4 - index * CORRIDOR_LIGHT_GAP]}
              intensity={2.2}
              distance={5}
              color={rooms[index % rooms.length].palette.glow}
            />
          </group>
        ))}
      </group>
      <EntranceDoors entered={entered} onEnter={onEnter} />
      {rooms.map((room, index) => (
        <Door
          key={room.id}
          room={room}
          index={index}
          entered={entered}
          onOpen={onOpen}
          onHover={onHover}
          focused={focusIndex === index}
          opening={openingIndex === index}
        />
      ))}
      <Guide cameraZ={cameraZ} />
      <group ref={corridorDust}>
        <Sparkles
          count={72}
          scale={[6, 2.8, 78]}
          position={[0, 0.4, 0]}
          size={1.15}
          speed={0.16}
          color="#c3a17f"
          opacity={0.35}
        />
      </group>
    </>
  );
}

export default function CorridorScene({
  navigation,
  entered,
  focusIndex,
  openingIndex = null,
  onOpen,
  onHover,
  onEnter,
}) {
  const dpr = useMemo(() => {
    if (typeof window === "undefined") return [1, 1.5];
    return window.innerWidth < 760 ? [1, 1.25] : [1, 1.7];
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0.12, 18], fov: 56, near: 0.1, far: 420 }}
      dpr={dpr}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.03;
      }}
    >
      <Corridor
        navigation={navigation}
        entered={entered}
        focusIndex={focusIndex}
        openingIndex={openingIndex}
        onOpen={onOpen}
        onHover={onHover}
        onEnter={onEnter}
      />
    </Canvas>
  );
}
