"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  COLOR_MODE_TO_UNIFORM,
  SHAPE_TYPE_TO_UNIFORM,
  type SceneShape,
  type WaveParams,
} from "@/lib/types";
import { waveFragmentShader, waveVertexShader } from "@/lib/shaders";

interface WaveShapeProps {
  shape: SceneShape;
  params: WaveParams;
  animTime: React.MutableRefObject<number>;
}

function createGeometry(type: SceneShape["type"], gridSize: number): THREE.BufferGeometry {
  switch (type) {
    case "wave": {
      const segments = gridSize;
      const geometry = new THREE.PlaneGeometry(10, 10, segments, segments);
      geometry.rotateX(-Math.PI / 2);
      return geometry;
    }
    case "sphere":
      return new THREE.SphereGeometry(1, 64, 48);
    case "cube":
      return new THREE.BoxGeometry(1.4, 1.4, 1.4, 24, 24, 24);
    case "torus":
      return new THREE.TorusGeometry(0.85, 0.32, 32, 64);
    case "cone":
      return new THREE.ConeGeometry(0.9, 1.8, 48, 16);
    case "octahedron":
      return new THREE.OctahedronGeometry(1.1, 3);
    default:
      return new THREE.SphereGeometry(1, 32, 24);
  }
}

export function WaveShape({ shape, params, animTime }: WaveShapeProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(
    () => createGeometry(shape.type, params.gridSize),
    [shape.type, params.gridSize],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: params.amplitude },
      uFrequency: { value: params.frequency },
      uSpeed: { value: params.speed },
      uNoiseScale: { value: params.noiseScale },
      uWaveInfluence: { value: shape.waveInfluence },
      uShapeType: { value: SHAPE_TYPE_TO_UNIFORM[shape.type] },
      uColorMode: { value: COLOR_MODE_TO_UNIFORM[params.colorMode] },
      uLightDir: { value: new THREE.Vector3(0.5, 0.8, 0.3) },
      uCameraPos: { value: new THREE.Vector3() },
    }),
    [shape.type, shape.waveInfluence, params.colorMode],
  );

  useFrame(({ camera }) => {
    if (!materialRef.current) return;

    materialRef.current.uniforms.uTime.value = animTime.current;
    materialRef.current.uniforms.uAmplitude.value = params.amplitude;
    materialRef.current.uniforms.uFrequency.value = params.frequency;
    materialRef.current.uniforms.uSpeed.value = params.speed;
    materialRef.current.uniforms.uNoiseScale.value = params.noiseScale;
    materialRef.current.uniforms.uWaveInfluence.value = shape.waveInfluence;
    materialRef.current.uniforms.uShapeType.value = SHAPE_TYPE_TO_UNIFORM[shape.type];
    materialRef.current.uniforms.uColorMode.value = COLOR_MODE_TO_UNIFORM[params.colorMode];
    materialRef.current.uniforms.uCameraPos.value.copy(camera.position);
  });

  if (!shape.visible) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={shape.position}
      rotation={shape.rotation}
      scale={shape.scale}
    >
      <shaderMaterial
        ref={materialRef}
        vertexShader={waveVertexShader}
        fragmentShader={waveFragmentShader}
        uniforms={uniforms}
        wireframe={params.wireframe}
      />
    </mesh>
  );
}
