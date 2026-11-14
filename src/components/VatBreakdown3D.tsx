// Interactive 3D VAT breakdown chart for the VAT calculator.
//
// - Wired to the calculator's live inputs: the parent passes the computed
//   breakdown, and the scene's update() re-aims the bar heights, so the bars
//   move as the user types — no server round-trip needed.
// - three.js is loaded with a dynamic import() after first paint (own chunk
//   via vite manualChunks); nothing here statically imports it.
// - On mobile / without WebGL / with reduced motion, a CSS bar chart with
//   the same values is shown instead, so the breakdown is always readable.
import React, { useEffect, useRef, useState } from 'react';
import type { VatBreakdownScene, VatBreakdownValues } from '../three/vatBreakdownScene';

export interface VatBreakdown3DProps {
  values: VatBreakdownValues;
  rate: number;
}

const BAR_HEX = ['#10b981', '#f59e0b', '#0ea5e9', '#a1a1aa'];

function fmt(v: number): string {
  return '৳' + Math.round(v).toLocaleString();
}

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

function CssBarChart({
  values,
  rate,
}: {
  values: VatBreakdownValues;
  rate: number;
}) {
  const items = [
    { label: 'Net Amount', value: values.net, color: BAR_HEX[0] },
    { label: `VAT (${rate}%)`, value: values.vat, color: BAR_HEX[1] },
    { label: 'Other Charges', value: values.other, color: BAR_HEX[2] },
    { label: 'Total', value: values.total, color: BAR_HEX[3] },
  ];
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="h-[280px] rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6 flex flex-col">
      <div className="flex-1 flex items-end justify-around gap-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2 h-full justify-end">
            <span className="text-xs font-black text-zinc-700">{fmt(item.value)}</span>
            <div
              className="w-12 sm:w-16 rounded-t-xl transition-all duration-500"
              style={{
                height: `${Math.max(4, (item.value / max) * 160)}px`,
                backgroundColor: item.color,
              }}
            />
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 text-center">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const VatBreakdown3D: React.FC<VatBreakdown3DProps> = ({ values, rate }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<VatBreakdownScene | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    if (!hostRef.current || sceneRef.current) return;
    if (
      !webglAvailable() ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setUseFallback(true);
      return;
    }

    let cancelled = false;
    import('../three/vatBreakdownScene')
      .then(({ VatBreakdownScene }) => {
        const host = hostRef.current;
        if (cancelled || !host || sceneRef.current) return;
        sceneRef.current = new VatBreakdownScene(host, values);
      })
      .catch(() => {
        if (!cancelled) setUseFallback(true);
      });

    return () => {
      cancelled = true;
      if (sceneRef.current) {
        sceneRef.current.dispose();
        sceneRef.current = null;
      }
    };
    // Mount only: the scene instance persists; values flow via update().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.update(values);
  }, [values]);

  const legend = [
    { label: 'Net Amount', value: values.net, color: BAR_HEX[0] },
    { label: `VAT (${rate}%)`, value: values.vat, color: BAR_HEX[1] },
    { label: 'Other Charges', value: values.other, color: BAR_HEX[2] },
    { label: 'Total', value: values.total, color: BAR_HEX[3] },
  ];

  return (
    <div className="space-y-4">
      {useFallback ? (
        <CssBarChart values={values} rate={rate} />
      ) : (
        <div
          ref={hostRef}
          className="relative h-[280px] rounded-2xl overflow-hidden border border-zinc-200 bg-gradient-to-b from-zinc-900 to-zinc-950"
          aria-label="Interactive 3D VAT breakdown chart. Move your pointer to tilt the view."
        />
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {legend.map((item) => (
          <span key={item.label} className="flex items-center gap-2 text-xs font-bold text-zinc-600">
            <span
              className="w-3 h-3 rounded-sm shrink-0"
              style={{ backgroundColor: item.color }}
            />
            {item.label}: <span className="font-mono">{fmt(item.value)}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default VatBreakdown3D;
