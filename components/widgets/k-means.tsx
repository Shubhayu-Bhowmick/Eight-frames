"use client";

import { useMemo, useState } from "react";
import { noise, seeded } from "./math";
import { Caption, Plot, WidgetButton } from "./ui";

type P = { x: number; y: number };

// Topic 1.9: k-means finds groups in data that has no labels at all.
const shapes = ["circle", "square", "triangle"] as const;

function Mark({ shape, x, y, filled }: { shape: (typeof shapes)[number]; x: number; y: number; filled: boolean }) {
  const fill = filled ? "#ffffff" : "#000000";
  const stroke = "#ffffff";
  if (shape === "square") return <rect x={x - 5} y={y - 5} width="10" height="10" fill={fill} stroke={stroke} strokeWidth="1.5" />;
  if (shape === "triangle") return <path d={`M${x} ${y - 6}L${x + 6} ${y + 5}L${x - 6} ${y + 5}Z`} fill={fill} stroke={stroke} strokeWidth="1.5" />;
  return <circle cx={x} cy={y} r="5" fill={fill} stroke={stroke} strokeWidth="1.5" />;
}

export function KMeans() {
  const points = useMemo(() => {
    const rand = seeded(3);
    const blobs: P[] = [
      { x: 2, y: 2 },
      { x: 7, y: 3 },
      { x: 4.5, y: 7 },
    ];
    return blobs.flatMap((c) => Array.from({ length: 14 }, () => ({ x: c.x + noise(rand, 2.2), y: c.y + noise(rand, 2.2) })));
  }, []);
  const start: P[] = [
    { x: 1, y: 8 },
    { x: 2, y: 7.5 },
    { x: 3, y: 8.5 },
  ];
  const [centers, setCenters] = useState<P[]>(start);
  const [assigned, setAssigned] = useState<number[] | null>(null);
  const [round, setRound] = useState(0);

  const nearest = (p: P, cs: P[]) =>
    cs.reduce((best, c, i) => ((p.x - c.x) ** 2 + (p.y - c.y) ** 2 < (p.x - cs[best].x) ** 2 + (p.y - cs[best].y) ** 2 ? i : best), 0);

  const next = () => {
    if (!assigned) {
      setAssigned(points.map((p) => nearest(p, centers)));
      return;
    }
    // Move each center to the middle of its group, then reassign.
    const moved = centers.map((c, i) => {
      const group = points.filter((_, j) => assigned[j] === i);
      return group.length ? { x: group.reduce((a, p) => a + p.x, 0) / group.length, y: group.reduce((a, p) => a + p.y, 0) / group.length } : c;
    });
    setCenters(moved);
    setAssigned(points.map((p) => nearest(p, moved)));
    setRound((r) => r + 1);
  };

  const X = (x: number) => 40 + (x / 10) * 545;
  const Y = (y: number) => 230 - (y / 10) * 210;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <WidgetButton onClick={next} primary>
          {assigned ? "Move centers and regroup" : "Group each point by its nearest center"}
        </WidgetButton>
        <WidgetButton
          onClick={() => {
            setCenters(start);
            setAssigned(null);
            setRound(0);
          }}
        >
          Reset
        </WidgetButton>
      </div>
      <Plot label={`k-means with 3 centers after ${round} rounds.`}>
        {points.map((p, i) => (
          <Mark key={i} shape={assigned ? shapes[assigned[i]] : "circle"} x={X(p.x)} y={Y(p.y)} filled={!assigned} />
        ))}
        {centers.map((c, i) => (
          <g key={i}>
            <path d={`M${X(c.x) - 10} ${Y(c.y)}H${X(c.x) + 10}M${X(c.x)} ${Y(c.y) - 10}V${Y(c.y) + 10}`} stroke="#ffffff" strokeWidth="3" />
            <Mark shape={shapes[i]} x={X(c.x) + 16} y={Y(c.y) - 14} filled />
          </g>
        ))}
      </Plot>
      <Caption>
        No point has a label. k-means places 3 centers (crosses), groups every point with its nearest center (shapes), moves each
        center to the middle of its group, and repeats until nothing changes. Round {round}.
      </Caption>
    </div>
  );
}
