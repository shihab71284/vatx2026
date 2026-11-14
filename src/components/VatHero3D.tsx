// Lazy 3D hero for the Dashboard landing surface (vatx.bd).
//
// - This module imports NO three.js statically: the scene is loaded with a
//   dynamic import() after first paint, so `three` never enters the main
//   bundle (it lands in its own chunk via vite manualChunks).
// - Rendered only on desktop (Dashboard gates on min-width:1024px + fine
//   pointer). If WebGL is unavailable or the user prefers reduced motion,
//   a static decorative panel is shown instead — no blank space, no CLS
//   (the host keeps a fixed height).
import React, { useEffect, useRef, useState } from 'react';
import { Coins, Calculator, Receipt } from 'lucide-react';
import type { VatHeroScene } from '../three/vatHeroScene';

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      (canvas as HTMLCanvasElement & { getContext(s: string): unknown }).getContext(
        'experimental-webgl',
      )
    );
  } catch {
    return false;
  }
}

function StaticHeroFallback() {
  return (
    <div className="relative h-[280px] rounded-2xl overflow-hidden border border-zinc-800 bg-gradient-to-r from-amber-500/10 via-[#090D16] to-emerald-500/10 flex items-center justify-center">
      <div className="absolute -top-16 -right-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 flex items-center gap-6">
        <span className="p-4 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400">
          <Coins size={36} />
        </span>
        <span className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-100">
          <Calculator size={36} />
        </span>
        <span className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
          <Receipt size={36} />
        </span>
      </div>
      <p className="absolute bottom-4 inset-x-0 text-center text-[11px] font-mono uppercase tracking-[0.25em] text-zinc-500">
        VAT · TAX · NBR — Interactive 3D
      </p>
    </div>
  );
}

const VatHero3D: React.FC = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<VatHeroScene | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!hostRef.current || sceneRef.current) return;
    if (!webglAvailable()) {
      setFailed(true);
      return;
    }
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let cancelled = false;
    // Load the scene after first paint so the heavy 3D engine never blocks
    // the initial render. The host has a fixed height, so no layout shift.
    import('../three/vatHeroScene')
      .then(({ VatHeroScene }) => {
        const host = hostRef.current;
        if (cancelled || !host || sceneRef.current) return;
        sceneRef.current = new VatHeroScene(host, { reducedMotion });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (sceneRef.current) {
        sceneRef.current.dispose();
        sceneRef.current = null;
      }
    };
  }, []);

  if (failed) return <StaticHeroFallback />;

  return (
    <div
      ref={hostRef}
      className="relative h-[280px] rounded-2xl overflow-hidden border border-zinc-800 bg-[#090D16]"
      aria-label="Interactive 3D — VAT and tax visuals. Move your pointer to explore."
    />
  );
};

export default VatHero3D;
