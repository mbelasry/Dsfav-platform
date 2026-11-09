"use client";

export interface SparklineProps {
  values: number[];
  colorVar?: string;
  label?: string;
  unit?: string;
  className?: string;
  height?: number;
}

export function Sparkline({
  values,
  colorVar = "var(--primary)",
  label = "Évolution",
  unit = "",
  className = "",
  height = 56,
}: SparklineProps) {
  const recentValues = values.slice(-10);

  if (recentValues.length === 0) {
    return null;
  }

  const formattedValues = recentValues
    .map((v) => `${v.toString().replace(".", ",")}${unit ? ` ${unit}` : ""}`)
    .join(", ");

  const min = Math.min(...recentValues);
  const max = Math.max(...recentValues);
  const range = max - min || 1;

  const width = 200;
  const paddingX = 8;
  const paddingY = 8;
  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingY * 2;

  const points = recentValues.map((v, idx) => {
    const x =
      recentValues.length === 1
        ? width / 2
        : paddingX + (idx / (recentValues.length - 1)) * innerWidth;
    const y = paddingY + innerHeight * (1 - (v - min) / range);
    return { x: +x.toFixed(1), y: +y.toFixed(1) };
  });

  const pathD = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, "");

  const lastPoint = points[points.length - 1];

  return (
    <div
      role="img"
      aria-label={`${label} : ${formattedValues}`}
      className={`w-full ${className}`}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full h-[56px] block overflow-visible select-none"
        aria-hidden="true"
      >
        <path
          d={pathD}
          fill="none"
          stroke={colorVar}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {lastPoint ? (
          <circle
            cx={lastPoint.x}
            cy={lastPoint.y}
            r="3.5"
            fill={colorVar}
          />
        ) : null}
      </svg>
    </div>
  );
}
