"use client";

import dynamic from "next/dynamic";

const WaveRunner = dynamic(() => import("./WaveRunner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen w-screen items-center justify-center bg-[#050508] font-mono text-sm text-white/60">
      Loading WaveRunner 2.0…
    </div>
  ),
});

export default function WaveRunnerPage() {
  return <WaveRunner />;
}
