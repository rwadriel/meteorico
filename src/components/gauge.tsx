/** Medidor semicircular segmentado (estilo velocímetro) que mostra 0–100%. */
export function Gauge({
  value,
  caption,
}: {
  value: number;
  caption?: string;
}) {
  const N = 30;
  const filled = Math.round((Math.max(0, Math.min(100, value)) / 100) * N);
  const cx = 100;
  const cy = 100;
  const rIn = 58;
  const rOut = 84;

  const ticks = Array.from({ length: N }, (_, i) => {
    const a = Math.PI - (i / (N - 1)) * Math.PI; // 180° -> 0°
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    return {
      x1: cx + rIn * cos,
      y1: cy - rIn * sin,
      x2: cx + rOut * cos,
      y2: cy - rOut * sin,
      on: i < filled,
    };
  });

  return (
    <svg viewBox="0 0 200 118" className="w-full max-w-[260px]">
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.on ? "var(--color-neon)" : "#34343b"}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ))}
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        className="fill-zinc-50"
        style={{ fontSize: 30, fontWeight: 700 }}
      >
        {value}%
      </text>
      {caption && (
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          className="fill-zinc-500"
          style={{ fontSize: 11 }}
        >
          {caption}
        </text>
      )}
    </svg>
  );
}
