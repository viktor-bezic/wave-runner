"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { SceneShape, WaveParams } from "@/lib/types";
import { WaveShape } from "./WaveShape";

interface WaveRunnerSceneProps {
  shapes: SceneShape[];
  params: WaveParams;
  animTime: React.MutableRefObject<number>;
}

function SceneContent({ shapes, params, animTime }: WaveRunnerSceneProps) {
  const { gl } = useThree();

  useEffect(() => {
    gl.setClearColor("#050508");
  }, [gl]);

  return (
    <>
      <color attach="background" args={["#050508"]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 8, 4]} intensity={0.6} />
      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        minDistance={3}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2 - 0.05}
      />
      {shapes.map((shape) => (
        <WaveShape key={shape.id} shape={shape} params={params} animTime={animTime} />
      ))}
    </>
  );
}

export function WaveRunnerScene({ shapes, params, animTime }: WaveRunnerSceneProps) {
  return (
    <Canvas
      className="h-full w-full touch-none"
      camera={{ position: [0, 4, 8], fov: 45, near: 0.1, far: 100 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: false }}
      dpr={[1, 2]}
    >
      <Suspense fallback={null}>
        <SceneContent shapes={shapes} params={params} animTime={animTime} />
      </Suspense>
    </Canvas>
  );
}

interface AnimationDriverProps {
  isPlaying: boolean;
  animTime: React.MutableRefObject<number>;
}

export function AnimationDriver({ isPlaying, animTime }: AnimationDriverProps) {
  const lastFrame = useRef(performance.now());

  useEffect(() => {
    let frame = 0;

    const tick = (now: number) => {
      if (isPlaying) {
        animTime.current += (now - lastFrame.current) / 1000;
      }
      lastFrame.current = now;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, animTime]);

  return null;
}
