"use client";

import { useCallback, useRef, useState } from "react";
import { DEFAULT_SHAPES, DEFAULT_WAVE_PARAMS, type SceneShape, type WaveParams } from "@/lib/types";
import { AnimationDriver, WaveRunnerScene } from "./WaveRunnerScene";
import { ControlPanel } from "./ControlPanel";

export default function WaveRunner() {
  const [params, setParams] = useState<WaveParams>({ ...DEFAULT_WAVE_PARAMS });
  const [shapes, setShapes] = useState<SceneShape[]>(
    DEFAULT_SHAPES.map((shape) => ({ ...shape })),
  );
  const animTime = useRef(0);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const handleExport = useCallback(() => {
    const canvas = canvasHostRef.current?.querySelector("canvas");
    if (!canvas) return;

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `waverunner-v2-${Date.now()}.png`;
    link.click();
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050508]">
      <div ref={canvasHostRef} className="absolute inset-0">
        <WaveRunnerScene shapes={shapes} params={params} animTime={animTime} />
      </div>

      <AnimationDriver isPlaying={params.isPlaying} animTime={animTime} />

      <ControlPanel
        params={params}
        shapes={shapes}
        onParamsChange={setParams}
        onShapesChange={setShapes}
        onExport={handleExport}
      />
    </div>
  );
}
