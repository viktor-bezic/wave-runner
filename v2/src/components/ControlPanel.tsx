"use client";

import { useState } from "react";
import {
  COLOR_MODES,
  DEFAULT_SHAPES,
  DEFAULT_WAVE_PARAMS,
  SHAPE_TYPES,
  type ColorMode,
  type SceneShape,
  type ShapeType,
  type WaveParams,
} from "@/lib/types";

interface ControlPanelProps {
  params: WaveParams;
  shapes: SceneShape[];
  onParamsChange: (params: WaveParams) => void;
  onShapesChange: (shapes: SceneShape[]) => void;
  onExport: () => void;
}

function WaveIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
      <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
      <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    </svg>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2.5">
      <label className="min-w-[5.5rem] shrink-0 text-[#ccc]">{label}</label>
      <input
        type="range"
        className="range-slider min-w-0 flex-1"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      <span className="w-10 shrink-0 text-right tabular-nums">
        {step >= 1 ? Math.round(value) : value.toFixed(1)}
      </span>
    </div>
  );
}

function ShapeCard({
  shape,
  onUpdate,
  onRemove,
  canRemove,
}: {
  shape: SceneShape;
  onUpdate: (shape: SceneShape) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  return (
    <div className="mb-2 rounded border border-white/10 bg-white/[0.04] p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-white/70">
          <input
            type="checkbox"
            checked={shape.visible}
            onChange={(e) => onUpdate({ ...shape, visible: e.target.checked })}
            className="accent-white"
          />
          {SHAPE_TYPES.find((s) => s.value === shape.type)?.label ?? shape.type}
        </label>
        <button
          type="button"
          disabled={!canRemove}
          onClick={onRemove}
          className="rounded px-2 py-0.5 text-[10px] text-white/50 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          Remove
        </button>
      </div>

      <select
        value={shape.type}
        onChange={(e) => onUpdate({ ...shape, type: e.target.value as ShapeType })}
        className="select-field mb-2"
      >
        {SHAPE_TYPES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <SliderRow
        label="Wave Mix"
        value={shape.waveInfluence}
        min={0}
        max={1}
        step={0.05}
        onChange={(waveInfluence) => onUpdate({ ...shape, waveInfluence })}
      />

      <SliderRow
        label="Scale"
        value={shape.scale}
        min={0.3}
        max={2}
        step={0.1}
        onChange={(scale) => onUpdate({ ...shape, scale })}
      />
    </div>
  );
}

export function ControlPanel({
  params,
  shapes,
  onParamsChange,
  onShapesChange,
  onExport,
}: ControlPanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  const updateParam = <K extends keyof WaveParams>(key: K, value: WaveParams[K]) => {
    onParamsChange({ ...params, [key]: value });
  };

  const updateShape = (id: string, next: SceneShape) => {
    onShapesChange(shapes.map((shape) => (shape.id === id ? next : shape)));
  };

  const removeShape = (id: string) => {
    onShapesChange(shapes.filter((shape) => shape.id !== id));
  };

  const addShape = (type: ShapeType) => {
    const count = shapes.filter((s) => s.type === type).length + 1;
    const angle = (count * 1.3) % (Math.PI * 2);
    const radius = 2 + (count % 3) * 0.8;

    onShapesChange([
      ...shapes,
      {
        id: `${type}-${Date.now()}`,
        type,
        position: [Math.cos(angle) * radius, 1 + (count % 2) * 0.5, Math.sin(angle) * radius],
        rotation: [Math.random() * 0.6, Math.random() * 0.6, Math.random() * 0.3],
        scale: type === "wave" ? 1 : 0.9,
        visible: true,
        waveInfluence: type === "wave" ? 1 : 0.6,
      },
    ]);
  };

  const resetScene = () => {
    onShapesChange(DEFAULT_SHAPES.map((shape) => ({ ...shape })));
    onParamsChange({ ...DEFAULT_WAVE_PARAMS });
  };

  return (
    <div
      className={`fixed right-4 top-4 z-10 box-border w-[min(340px,calc(100vw-32px))] min-w-[280px] rounded-lg bg-black/70 p-4 font-mono text-xs text-[#ccc] backdrop-blur-md ${collapsed ? "pb-3" : ""}`}
      style={{ colorScheme: "dark" }}
    >
      <div className="mb-3 flex min-h-8 items-center justify-between gap-2.5">
        <h3 className="m-0 flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap p-0 text-[13px] font-normal text-white">
          <WaveIcon className="shrink-0 opacity-95" />
          WAVE RUNNER 2.0
        </h3>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          className="inline-flex h-7 w-[30px] shrink-0 items-center justify-center rounded border border-white/25 bg-white/10 text-[#ccc] hover:bg-white/20 hover:text-white"
          aria-label={collapsed ? "Expand panel" : "Collapse panel"}
        >
          {collapsed ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14" />
            </svg>
          )}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="mb-3 flex gap-2">
            <button
              type="button"
              disabled={params.isPlaying}
              onClick={() => updateParam("isPlaying", true)}
              className="btn-panel flex flex-1 items-center justify-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              Play
            </button>
            <button
              type="button"
              disabled={!params.isPlaying}
              onClick={() => updateParam("isPlaying", false)}
              className="btn-panel flex flex-1 items-center justify-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
              </svg>
              Pause
            </button>
          </div>

          <button type="button" onClick={onExport} className="btn-panel mb-2 w-full">
            Export PNG
          </button>

          <p className="mb-2 text-[10px] uppercase tracking-[0.12em] text-white/45">Wave Parameters</p>

          <SliderRow
            label="Amplitude"
            value={params.amplitude}
            min={0.1}
            max={3}
            step={0.1}
            onChange={(amplitude) => updateParam("amplitude", amplitude)}
          />
          <SliderRow
            label="Frequency"
            value={params.frequency}
            min={0.5}
            max={5}
            step={0.1}
            onChange={(frequency) => updateParam("frequency", frequency)}
          />
          <SliderRow
            label="Speed"
            value={params.speed}
            min={0.1}
            max={3}
            step={0.1}
            onChange={(speed) => updateParam("speed", speed)}
          />
          <SliderRow
            label="Grid Size"
            value={params.gridSize}
            min={32}
            max={256}
            step={16}
            onChange={(gridSize) => updateParam("gridSize", Math.round(gridSize))}
          />
          <SliderRow
            label="Noise Scale"
            value={params.noiseScale}
            min={0}
            max={2}
            step={0.1}
            onChange={(noiseScale) => updateParam("noiseScale", noiseScale)}
          />

          <label className="mb-1.5 block text-[#ccc]">Color theme</label>
          <select
            value={params.colorMode}
            onChange={(e) => updateParam("colorMode", e.target.value as ColorMode)}
            className="select-field mb-2"
          >
            {COLOR_MODES.map((mode) => (
              <option key={mode.value} value={mode.value}>
                {mode.label}
              </option>
            ))}
          </select>

          <label className="mb-3 flex items-center gap-2">
            <input
              type="checkbox"
              checked={params.wireframe}
              onChange={(e) => updateParam("wireframe", e.target.checked)}
              className="accent-white"
            />
            Wireframe
          </label>

          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Scene Shapes</p>
            <button
              type="button"
              onClick={resetScene}
              className="rounded px-2 py-0.5 text-[10px] text-white/50 hover:bg-white/10 hover:text-white"
            >
              Reset
            </button>
          </div>

          {shapes.map((shape) => (
            <ShapeCard
              key={shape.id}
              shape={shape}
              onUpdate={(next) => updateShape(shape.id, next)}
              onRemove={() => removeShape(shape.id)}
              canRemove={shapes.length > 1}
            />
          ))}

          <p className="mb-1.5 mt-3 text-[10px] uppercase tracking-[0.12em] text-white/45">Add Shape</p>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            {SHAPE_TYPES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => addShape(option.value)}
                className="rounded border border-white/15 bg-white/[0.06] px-1 py-1.5 text-[10px] text-white/80 hover:bg-white/15 hover:text-white"
              >
                + {option.label.replace("Wave ", "")}
              </button>
            ))}
          </div>

          <a
            href="http://hypernormal.space"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block pt-1 text-center text-[9px] tracking-[0.08em] text-white/40 no-underline hover:text-white/60 hover:underline"
          >
            HYPERNORMAL LABS
          </a>
        </>
      )}
    </div>
  );
}
