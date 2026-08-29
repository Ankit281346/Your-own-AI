import React from 'react';
import { getDimensionColor } from '../../utils/formatters';

interface EmbeddingSparklineProps {
  embedding: number[];
  height?: number;
  showLabels?: boolean;
}

export const EmbeddingSparkline: React.FC<EmbeddingSparklineProps> = ({
  embedding,
  height = 48,
  showLabels = true,
}) => {
  if (!embedding || embedding.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div
        className="flex items-end gap-1 w-full bg-dark-950/80 p-2 rounded-lg border border-slate-800/80"
        style={{ height }}
      >
        {embedding.map((val, idx) => {
          const color = getDimensionColor(idx);
          const barHeight = Math.max(8, Math.min(100, Math.round(val * 100)));

          return (
            <div
              key={idx}
              className="flex-1 group relative flex flex-col justify-end items-center h-full"
            >
              {/* Tooltip on hover */}
              <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-900 border border-slate-700 text-[10px] text-white px-1.5 py-0.5 rounded shadow-lg pointer-events-none z-20 whitespace-nowrap font-mono">
                d{idx}: {val.toFixed(3)}
              </div>

              {/* Coordinate bar */}
              <div
                className="w-full rounded-t-sm transition-all duration-300 group-hover:brightness-125"
                style={{
                  height: `${barHeight}%`,
                  backgroundColor: color,
                  opacity: 0.85,
                }}
              />
            </div>
          );
        })}
      </div>

      {showLabels && (
        <div className="flex justify-between text-[9px] font-mono text-slate-500 px-1">
          <span className="text-cyan-400/80 font-medium">CS (0-3)</span>
          <span className="text-purple-400/80 font-medium">MATH (4-7)</span>
          <span className="text-amber-400/80 font-medium">FOOD (8-11)</span>
          <span className="text-emerald-400/80 font-medium">SPORT (12-15)</span>
        </div>
      )}
    </div>
  );
};
