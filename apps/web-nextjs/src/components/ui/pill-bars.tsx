import type { ReactNode } from "react";

export interface PillBarItem {
  id: string;
  label: string;
  value: number;
  isBaseline?: boolean;
  isSelected?: boolean;
  color?: string;
  displayValue?: string;
}

export interface PillBarsProps {
  items: PillBarItem[];
  threshold?: {
    value: number;
    label: string;
  };
  max?: number;
  height?: number;
  unit?: string;
  className?: string;
  header?: ReactNode;
}

export function PillBars({
  items,
  threshold,
  max: customMax,
  height = 180,
  unit = "",
  className = "",
  header,
}: PillBarsProps) {
  const calculatedMax = Math.max(
    ...items.map((i) => i.value),
    threshold ? threshold.value : 0,
    1,
  );
  const maxValue = (customMax ?? calculatedMax) * 1.15; // 15% headroom for top labels

  const svgWidth = Math.max(items.length * 64, 240);
  const barWidth = 28;
  const paddingX = 32;
  const availableWidth = svgWidth - paddingX * 2;
  const step = items.length > 1 ? availableWidth / (items.length - 1) : availableWidth / 2;

  const thresholdY = threshold
    ? height - (threshold.value / maxValue) * (height - 30) - 20
    : null;

  return (
    <div className={`space-y-3 ${className}`}>
      {header}

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${height}`}
          className="w-full h-auto min-w-[240px] select-none"
          role="img"
          aria-label="Graphique en barres arrondies"
        >
          <defs>
            <pattern
              id="diagonalHatch"
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line x1="0" y1="0" x2="0" y2="6" stroke="#94A3B8" strokeWidth="2" />
            </pattern>
          </defs>

          {/* Dotted threshold line */}
          {threshold && thresholdY !== null ? (
            <g>
              <line
                x1={paddingX - 10}
                y1={thresholdY}
                x2={svgWidth - paddingX + 10}
                y2={thresholdY}
                stroke="#6B7085"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <rect
                x={svgWidth - paddingX - 90}
                y={thresholdY - 10}
                width="95"
                height="18"
                rx="9"
                fill="#141B34"
              />
              <text
                x={svgWidth - paddingX - 42}
                y={thresholdY + 3}
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="500"
                textAnchor="middle"
              >
                {threshold.label}
              </text>
            </g>
          ) : null}

          {/* Pill Bars */}
          {items.map((item, idx) => {
            const cx = paddingX + (items.length === 1 ? availableWidth / 2 : idx * step);
            const barHeight = Math.max(12, (item.value / maxValue) * (height - 40));
            const y = height - barHeight - 20;

            const isHatched = item.isBaseline;
            const fill = isHatched
              ? "url(#diagonalHatch)"
              : item.color ?? (item.isSelected ? "#2B7A6F" : "#5B6075");

            const formattedVal =
              item.displayValue ??
              `${item.value.toString().replace(".", ",")}${unit ? ` ${unit}` : ""}`;

            return (
              <g key={item.id} className="transition-all duration-200">
                {/* Background outline/track for hatched baseline if needed */}
                {isHatched ? (
                  <rect
                    x={cx - barWidth / 2}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={barWidth / 2}
                    fill="#F1F5F9"
                  />
                ) : null}

                {/* Actual Bar */}
                <rect
                  x={cx - barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={barWidth / 2}
                  fill={fill}
                  stroke={isHatched ? "#94A3B8" : "none"}
                  strokeWidth={isHatched ? "1" : "0"}
                />

                {/* Value on top of bar */}
                {(item.isSelected || item.displayValue) ? (
                  <text
                    x={cx}
                    y={y - 8}
                    fill="#16192C"
                    fontSize="11"
                    fontWeight="600"
                    textAnchor="middle"
                    className="font-tabular"
                  >
                    {formattedVal}
                  </text>
                ) : null}

                {/* X axis Label */}
                <text
                  x={cx}
                  y={height - 4}
                  fill="#6B7085"
                  fontSize="11"
                  fontWeight="500"
                  textAnchor="middle"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
