const SIZE_MAP = {
  sm: { box: 32, radius: 14, stroke: 3.5, font: 7 },
  lg: { box: 46, radius: 19, stroke: 4, font: 8 },
} as const;

interface TasksRingProps {
  id: string;
  total: number;
  done: number;
  size?: keyof typeof SIZE_MAP;
}

export function TasksRing({ id, total, done, size = "sm" }: TasksRingProps) {
  const { box, radius, stroke, font } = SIZE_MAP[size];
  const circumference = 2 * Math.PI * radius;
  const center = box / 2;
  const pct = total > 0 ? Math.min(done / total, 1) : 0;
  const doneArc = pct * circumference;

  return (
    <div id={id} className="flex items-center gap-2">
      <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="shrink-0">
        <circle
          cx={center} cy={center} r={radius}
          fill="none"
          stroke="#ef4444"
          strokeWidth={stroke}
          strokeOpacity="0.25"
        />
        {doneArc > 0 && (
          <circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke="#22c55e"
            strokeWidth={stroke}
            strokeDasharray={`${doneArc} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
        <text
          x={center} y={center}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={font}
          fontWeight={size === "lg" ? 700 : 400}
          fill="currentColor"
          fontFamily="inherit"
        >
          {Math.round(pct * 100)}%
        </text>
      </svg>
      <span className="text-xs text-muted-foreground tabular-nums">
        {done}/{total} tasks
      </span>
    </div>
  );
}
