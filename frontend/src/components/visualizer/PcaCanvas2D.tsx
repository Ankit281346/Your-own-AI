import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { getCategoryStyle, formatDistance } from '../../utils/formatters';
import { getPcaBounds } from '../../utils/pca';

export const PcaCanvas2D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const {
    pcaPoints,
    searchHits,
    queryPoint,
    selectedVector,
    setSelectedVector,
    hoveredVectorId,
    setHoveredVectorId,
  } = useApp();

  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    title: string;
    category: string;
    id: number;
    distance?: number;
  }>({
    visible: false,
    x: 0,
    y: 0,
    title: '',
    category: '',
    id: 0,
  });

  const hitIds = React.useMemo(() => {
    return new Set(searchHits.map((h) => h.id));
  }, [searchHits]);

  const hitDistances = React.useMemo(() => {
    const map = new Map<number, number>();
    searchHits.forEach((h) => map.set(h.id, h.distance));
    return map;
  }, [searchHits]);

  const worldToCanvas = useCallback(
    (wx: number, wy: number, width: number, height: number) => {
      const bounds = getPcaBounds(pcaPoints);
      const padding = 70;
      const rx = bounds.maxX - bounds.minX || 1;
      const ry = bounds.maxY - bounds.minY || 1;

      const cx = padding + ((wx - bounds.minX) / rx) * (width - 2 * padding);
      const cy = height - padding - ((wy - bounds.minY) / ry) * (height - 2 * padding);

      return [cx, cy];
    },
    [pcaPoints]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let pulse = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      const bgGrd = ctx.createRadialGradient(
        width / 2,
        height / 2,
        20,
        width / 2,
        height / 2,
        Math.max(width, height)
      );
      bgGrd.addColorStop(0, '#0a0c16');
      bgGrd.addColorStop(1, '#05060a');
      ctx.fillStyle = bgGrd;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#121422';
      ctx.lineWidth = 1;
      const gridCount = 8;
      for (let i = 0; i <= gridCount; i++) {
        const tx = 60 + (i / gridCount) * (width - 120);
        const ty = 60 + (i / gridCount) * (height - 120);

        ctx.beginPath();
        ctx.moveTo(tx, 60);
        ctx.lineTo(tx, height - 60);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(60, ty);
        ctx.lineTo(width - 60, ty);
        ctx.stroke();
      }

      ctx.fillStyle = '#2d3250';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText('Principal Component 1 (PC₁) →', width / 2 - 90, height - 20);

      ctx.save();
      ctx.translate(22, height / 2 + 80);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Principal Component 2 (PC₂) →', 0, 0);
      ctx.restore();

      ctx.fillStyle = '#262a42';
      ctx.font = '12px Plus Jakarta Sans, sans-serif';
      ctx.fillText('2D PCA Semantic Projection Space', 70, 32);

      if (queryPoint && hitIds.size > 0) {
        const [qx, qy] = worldToCanvas(queryPoint.x, queryPoint.y, width, height);

        for (const pt of pcaPoints) {
          if (!hitIds.has(pt.item.id)) continue;
          const [px, py] = worldToCanvas(pt.x, pt.y, width, height);

          ctx.save();
          ctx.strokeStyle = 'rgba(0, 217, 255, 0.3)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(qx, qy);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.restore();
        }
      }

      for (const pt of pcaPoints) {
        const [cx, cy] = worldToCanvas(pt.x, pt.y, width, height);
        const catStyle = getCategoryStyle(pt.item.category);
        const isHit = hitIds.has(pt.item.id);
        const isSelected = selectedVector?.id === pt.item.id;
        const isHovered = hoveredVectorId === pt.item.id;

        const baseRadius = isHit ? 9 : 6.5;

        if (isHit) {
          const rippleRadius = baseRadius + 6 + Math.sin(pulse) * 4;
          ctx.beginPath();
          ctx.arc(cx, cy, rippleRadius, 0, 2 * Math.PI);
          ctx.strokeStyle = `${catStyle.hex}66`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        const glowGrd = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          baseRadius * (isHit || isSelected ? 3.5 : 2.5)
        );
        glowGrd.addColorStop(0, isHit || isSelected ? `${catStyle.hex}cc` : `${catStyle.hex}66`);
        glowGrd.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 3.5, 0, 2 * Math.PI);
        ctx.fillStyle = glowGrd;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius, 0, 2 * Math.PI);
        ctx.fillStyle = catStyle.hex;
        ctx.fill();

        if (isHovered || isSelected) {
          ctx.beginPath();
          ctx.arc(cx, cy, baseRadius + 4, 0, 2 * Math.PI);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      if (queryPoint) {
        const [qx, qy] = worldToCanvas(queryPoint.x, queryPoint.y, width, height);

        ctx.save();
        ctx.translate(qx, qy);
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 20;

        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          const radius = i % 2 === 0 ? 12 : 5;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillText('⚡ Query Vector', qx + 16, qy + 4);
      }

      pulse += 0.06;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [pcaPoints, hitIds, queryPoint, selectedVector, hoveredVectorId, worldToCanvas]);

  useEffect(() => {
    const handleResize = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    let closestItem: (typeof pcaPoints)[0] | null = null;
    let minDistance = 20;

    for (const pt of pcaPoints) {
      const [cx, cy] = worldToCanvas(pt.x, pt.y, canvas.width, canvas.height);
      const d = Math.hypot(mx - cx, my - cy);
      if (d < minDistance) {
        minDistance = d;
        closestItem = pt;
      }
    }

    if (closestItem) {
      setHoveredVectorId(closestItem.item.id);
      setTooltip({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        id: closestItem.item.id,
        title: closestItem.item.metadata,
        category: closestItem.item.category,
        distance: hitDistances.get(closestItem.item.id),
      });
    } else {
      setHoveredVectorId(null);
      setTooltip((prev) => ({ ...prev, visible: false }));
    }
  };

  const handleMouseLeave = () => {
    setHoveredVectorId(null);
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  const handleClick = () => {
    if (hoveredVectorId) {
      const item = pcaPoints.find((p) => p.item.id === hoveredVectorId)?.item || null;
      setSelectedVector(item);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-slate-800 bg-dark-950 flex flex-col">
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2.5 bg-dark-900/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#00d9ff] shadow-[0_0_6px_#00d9ff]" />
          <span className="text-slate-300">CS</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#b388ff] shadow-[0_0_6px_#b388ff]" />
          <span className="text-slate-300">Math</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ffb74d] shadow-[0_0_6px_#ffb74d]" />
          <span className="text-slate-300">Food</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#69f0ae] shadow-[0_0_6px_#69f0ae]" />
          <span className="text-slate-300">Sports</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#34d399] shadow-[0_0_6px_#34d399]" />
          <span className="text-slate-300">Docs (RAG)</span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className="w-full h-full cursor-crosshair block"
      />

      {tooltip.visible && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-3 bg-dark-900/95 backdrop-blur-md border border-slate-700/80 p-3 rounded-xl shadow-2xl max-w-xs animate-fade-in"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded font-bold"
              style={{
                backgroundColor: `${getCategoryStyle(tooltip.category).hex}22`,
                color: getCategoryStyle(tooltip.category).hex,
              }}
            >
              {tooltip.category}
            </span>
            <span className="text-[10px] font-mono text-slate-400">ID #{tooltip.id}</span>
          </div>
          <p className="text-xs font-medium text-white leading-snug">{tooltip.title}</p>

          {tooltip.distance !== undefined && (
            <div className="mt-2 pt-1.5 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-brand-cyan">
              <span>Distance to query:</span>
              <span className="font-bold">{formatDistance(tooltip.distance)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
