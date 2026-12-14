import React, { useEffect, useRef, useState } from 'react';

interface CyberPuzzleGlobeProps {
  highlightedPillarIndex: number | null;
  size?: number;
  verifiedCount?: number;
  localGpuHours?: number;
  isDark?: boolean;
}

interface TileDef {
  id: string;
  row: number;
  col: number;
  lat0: number;
  lat1: number;
  lon0: number;
  lon1: number;
  glyph: string;
  desc: string;
  pillarIndex: number;
  missing: boolean;
  floatingOffset?: number;
  tone: 'sky' | 'rose' | 'white' | 'lilac';
}

// Plain, everyday words anyone can understand on the puzzle globe
const PLAIN_TILE_CATALOG: [string, string][] = [
  ['PAYROLL', 'Paychecks and automatic tax withholding'],
  ['DATABASE', 'Storing customer and order records safely'],
  ['ROUTING', 'Planning daily delivery truck stops'],
  ['TRACTOR', 'GPS steering for farm equipment'],
  ['WAREHOUSE', 'Tracking boxes, freezers, and shelves'],
  ['BILLING', 'Sending invoices and collecting payments'],
  ['CAD', '3D drawings for cutting metal parts'],
  ['LOCAL AI', 'AI models running on a home computer'],
  ['ROBOTICS', 'Open software for moving warehouse carts'],
  ['ACCOUNTING', 'Double-entry books and financial reports'],
  ['SENSORS', 'Temperature and safety monitors'],
  ['LINUX', 'Free operating system running most servers'],
  ['PATENTS', 'Inventions older than 20 years anyone can build'],
  ['CLINICS', 'Patient scheduling and health records'],
  ['SOLAR', 'Battery and power inverter controls'],
  ['INVENTORY', 'Counting stock across local stores'],
  ['MAPS', 'Open street and delivery routing maps'],
  ['CNC MILL', 'Automated metal and wood cutting paths'],
  ['PAYMENTS', 'Direct bank-to-bank transfer batches'],
  ['SUPPORT', 'Customer help desk and ticket queues'],
  ['CONTRACTS', 'Standard templates and price quotes'],
  ['TELEMETRY', 'Machine health and repair readings'],
  ['FILINGS', 'Public annual reports filed with the SEC'],
  ['OPEN CODE', 'Free software anyone can inspect and use'],
  ['FREEZERS', 'Cold-storage alerts for food safety']
];

const ROWS = 5;
const COLS = 10;

function buildPuzzleTiles(): TileDef[] {
  const tiles: TileDef[] = [];
  let idx = 0;
  const latBands = [75, 46, 15, -15, -45, -73];
  const tones: TileDef['tone'][] = ['sky', 'white', 'rose', 'white', 'lilac'];

  for (let r = 0; r < ROWS; r++) {
    const lat0 = (latBands[r] * Math.PI) / 180;
    const lat1 = (latBands[r + 1] * Math.PI) / 180;

    for (let c = 0; c < COLS; c++) {
      const lon0 = ((c * 36 - 180) * Math.PI) / 180;
      const lon1 = (((c + 1) * 36 - 180) * Math.PI) / 180;

      const isUpperCutaway =
        (r === 0 && (c === 1 || c === 2 || c === 3 || c === 7 || c === 8)) ||
        (r === 1 && (c === 2 || c === 3));

      let floatingOffset: number | undefined;
      let customGlyph: [string, string] | undefined;
      let tone: TileDef['tone'] = tones[(r * 2 + c) % tones.length];

      if (r === 0 && c === 2) {
        floatingOffset = 1.35;
        tone = 'sky';
        customGlyph = ['LOCAL AI', 'Home computers writing and testing open software'];
      } else if (r === 1 && c === 3) {
        floatingOffset = 1.28;
        tone = 'rose';
        customGlyph = ['ROBOTICS', 'Off-the-shelf warehouse and farm automation'];
      } else if (r === 0 && c === 8) {
        floatingOffset = 1.26;
        tone = 'white';
        customGlyph = ['PATENTS', 'Expired patents that belong to the public'];
      } else if (r === 0 && c === 1) {
        floatingOffset = 1.32;
        tone = 'rose';
        customGlyph = ['PAYROLL', 'Public tax tables turned into free tools'];
      }

      const [glyph, desc] = customGlyph || PLAIN_TILE_CATALOG[idx % PLAIN_TILE_CATALOG.length];

      tiles.push({
        id: `tile-${r}-${c}`,
        row: r,
        col: c,
        lat0,
        lat1,
        lon0,
        lon1,
        glyph,
        desc,
        pillarIndex: c % 10,
        missing: isUpperCutaway,
        floatingOffset,
        tone
      });
      idx++;
    }
  }
  return tiles;
}

const PUZZLE_TILES = buildPuzzleTiles();

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function sphToCart(lat: number, lon: number, radius: number): Vec3 {
  const cosLat = Math.cos(lat);
  return {
    x: radius * cosLat * Math.sin(lon),
    y: -radius * Math.sin(lat),
    z: radius * cosLat * Math.cos(lon)
  };
}

function rotatePoint(p: Vec3, yaw: number, pitch: number, roll: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy + p.z * sy;
  const y1 = p.y;
  const z1 = -p.x * sy + p.z * cy;

  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const x2 = x1;
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;

  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  return {
    x: x2 * cr - y2 * sr,
    y: x2 * sr + y2 * cr,
    z: z2
  };
}

function sampleJigsawTileBoundary(tile: TileDef, radius: number): Vec3[] {
  const pts: Vec3[] = [];
  const dLat = tile.lat1 - tile.lat0;
  const dLon = tile.lon1 - tile.lon0;
  const tabLat = Math.abs(dLat) * 0.165;
  const tabLon = Math.abs(dLon) * 0.165;

  const pushSph = (lat: number, lon: number) => pts.push(sphToCart(lat, lon, radius));
  const steps = 12;

  const neckPinch = (local: number) => {
    const bulb = Math.sin(local * Math.PI);
    const shoulder = Math.sin(local * Math.PI * 3) * 0.18;
    return bulb - shoulder;
  };

  const topDir = (tile.row + tile.col) % 2 === 0 ? 1 : -1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let bump = 0;
    let neckShift = 0;
    if (tile.row > 0 && t > 0.34 && t < 0.66) {
      const local = (t - 0.34) / 0.32;
      bump = neckPinch(local) * tabLat * topDir;
      neckShift = Math.sin(local * Math.PI * 2) * dLon * 0.035;
    }
    pushSph(tile.lat0 + bump, tile.lon0 + dLon * t + neckShift);
  }

  const rightDir = (tile.row + tile.col + 1) % 2 === 0 ? 1 : -1;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    let bump = 0;
    let neckShift = 0;
    if (t > 0.34 && t < 0.66) {
      const local = (t - 0.34) / 0.32;
      bump = neckPinch(local) * tabLon * rightDir;
      neckShift = Math.sin(local * Math.PI * 2) * dLat * 0.035;
    }
    pushSph(tile.lat0 + dLat * t + neckShift, tile.lon1 + bump);
  }

  const botDir = (tile.row + 1 + tile.col) % 2 === 0 ? 1 : -1;
  for (let i = 1; i <= steps; i++) {
    const t = 1 - i / steps;
    let bump = 0;
    let neckShift = 0;
    if (tile.row < ROWS - 1 && t > 0.34 && t < 0.66) {
      const local = (t - 0.34) / 0.32;
      bump = neckPinch(local) * tabLat * botDir;
      neckShift = Math.sin(local * Math.PI * 2) * dLon * 0.035;
    }
    pushSph(tile.lat1 + bump, tile.lon0 + dLon * t + neckShift);
  }

  const leftDir = (tile.row + tile.col) % 2 === 0 ? 1 : -1;
  for (let i = 1; i < steps; i++) {
    const t = 1 - i / steps;
    let bump = 0;
    let neckShift = 0;
    if (t > 0.34 && t < 0.66) {
      const local = (t - 0.34) / 0.32;
      bump = neckPinch(local) * tabLon * leftDir;
      neckShift = Math.sin(local * Math.PI * 2) * dLat * 0.035;
    }
    pushSph(tile.lat0 + dLat * t + neckShift, tile.lon0 + bump);
  }

  return pts;
}

export const CyberPuzzleGlobe: React.FC<CyberPuzzleGlobeProps> = ({
  highlightedPillarIndex,
  size = 356,
  isDark = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const highlightRef = useRef<number | null>(highlightedPillarIndex);
  highlightRef.current = highlightedPillarIndex;

  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const [hoveredGlyph, setHoveredGlyph] = useState<{ glyph: string; desc: string } | null>(null);
  const screenCentersRef = useRef<{ glyph: string; desc: string; sx: number; sy: number; z: number }[]>([]);

  const dragState = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    yaw: 0.44,
    pitch: 0.23,
    autoVelocity: 0.0032
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    let rafId = 0;
    let time = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const precomputedBoundaries = PUZZLE_TILES.map((t) => ({
      tile: t,
      surfacePts: sampleJigsawTileBoundary(t, 1.0),
      centerPt: sphToCart((t.lat0 + t.lat1) / 2, (t.lon0 + t.lon1) / 2, 1.02)
    }));

    const getTileColors = (tone: TileDef['tone'], dark: boolean, highlighted: boolean) => {
      if (highlighted) {
        return dark
          ? { fill: 'oklch(0.32 0.075 232)', stroke: 'oklch(0.78 0.12 230)', ink: 'oklch(0.96 0.02 230)' }
          : { fill: 'oklch(0.91 0.055 230)', stroke: 'oklch(0.46 0.145 240)', ink: 'oklch(0.24 0.08 244)' };
      }
      if (tone === 'sky') {
        return dark
          ? { fill: 'oklch(0.25 0.045 232)', stroke: 'rgb(255 255 255 / 0.28)', ink: 'oklch(0.90 0.05 230)' }
          : { fill: 'oklch(0.938 0.042 230)', stroke: 'rgb(15 23 42 / 0.24)', ink: 'oklch(0.28 0.085 242)' };
      }
      if (tone === 'rose') {
        return dark
          ? { fill: 'oklch(0.25 0.046 352)', stroke: 'rgb(255 255 255 / 0.28)', ink: 'oklch(0.91 0.05 352)' }
          : { fill: 'oklch(0.942 0.042 352)', stroke: 'rgb(15 23 42 / 0.24)', ink: 'oklch(0.32 0.105 352)' };
      }
      if (tone === 'lilac') {
        return dark
          ? { fill: 'oklch(0.24 0.036 288)', stroke: 'rgb(255 255 255 / 0.24)', ink: 'oklch(0.90 0.03 288)' }
          : { fill: 'oklch(0.952 0.026 288)', stroke: 'rgb(15 23 42 / 0.22)', ink: 'oklch(0.28 0.06 285)' };
      }
      return dark
        ? { fill: 'oklch(0.22 0.015 250)', stroke: 'rgb(255 255 255 / 0.22)', ink: 'oklch(0.93 0.01 245)' }
        : { fill: 'oklch(0.992 0.004 245)', stroke: 'rgb(15 23 42 / 0.22)', ink: 'oklch(0.22 0.024 252)' };
    };

    const renderFrame = () => {
      if (isVisible) {
        const dark = isDarkRef.current;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        // Optical centre: slightly above true vertical middle
        const cx = size / 2;
        const cy = size / 2 - 2;
        const R = size * 0.335;
        const focal = size * 1.45;
        const roll = -0.18;

        if (!dragState.current.dragging && !reducedMotion) {
          dragState.current.yaw += dragState.current.autoVelocity;
          time += 0.026;
        }

        const yaw = dragState.current.yaw;
        const pitch = dragState.current.pitch;

        const project = (p: Vec3): { sx: number; sy: number; scale: number } => {
          const persp = focal / (focal - p.z * R * 0.44);
          return {
            sx: cx + p.x * R * persp,
            sy: cy + p.y * R * persp,
            scale: persp
          };
        };

        // Subtle orbital ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.23);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.22, R * 0.36, 0, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? 'rgb(255 255 255 / 0.14)' : 'rgb(15 23 42 / 0.12)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Inner geodesic wireframe skeleton visible through the unfinished upper crown
        ctx.lineWidth = 0.85;
        ctx.strokeStyle = dark ? 'rgb(255 255 255 / 0.16)' : 'rgb(15 23 42 / 0.14)';
        for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
          const latRad = (latDeg * Math.PI) / 180;
          ctx.beginPath();
          for (let lonDeg = -180; lonDeg <= 180; lonDeg += 10) {
            const p = rotatePoint(sphToCart(latRad, (lonDeg * Math.PI) / 180, 0.93), yaw, pitch, roll);
            const pr = project(p);
            if (lonDeg === -180) ctx.moveTo(pr.sx, pr.sy);
            else ctx.lineTo(pr.sx, pr.sy);
          }
          ctx.stroke();
        }
        for (let lonDeg = -180; lonDeg < 180; lonDeg += 36) {
          const lonRad = (lonDeg * Math.PI) / 180;
          ctx.beginPath();
          for (let latDeg = -75; latDeg <= 75; latDeg += 10) {
            const p = rotatePoint(sphToCart((latDeg * Math.PI) / 180, lonRad, 0.93), yaw, pitch, roll);
            const pr = project(p);
            if (latDeg === -75) ctx.moveTo(pr.sx, pr.sy);
            else ctx.lineTo(pr.sx, pr.sy);
          }
          ctx.stroke();
        }

        const activePillar = highlightRef.current;
        const nextScreenCenters: { glyph: string; desc: string; sx: number; sy: number; z: number }[] = [];

        const drawableItems = precomputedBoundaries.map((item) => {
          const rotatedCenter = rotatePoint(item.centerPt, yaw, pitch, roll);
          const rotatedPts = item.surfacePts.map((pt) => rotatePoint(pt, yaw, pitch, roll));
          return {
            ...item,
            rotatedCenter,
            rotatedPts,
            depth: rotatedCenter.z
          };
        });

        drawableItems.sort((a, b) => a.depth - b.depth);

        for (const item of drawableItems) {
          const { tile, rotatedPts, rotatedCenter } = item;
          const isFront = rotatedCenter.z >= -0.06;
          const isHighlighted = activePillar !== null && tile.pillarIndex === activePillar;

          if (tile.missing) {
            if (isFront) {
              ctx.beginPath();
              rotatedPts.forEach((p, idx) => {
                const pr = project(p);
                if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
              });
              ctx.closePath();
              ctx.setLineDash([2, 3]);
              ctx.strokeStyle =
                tile.tone === 'rose' ? 'oklch(0.62 0.14 352)' : 'oklch(0.55 0.14 235)';
              ctx.lineWidth = 1.1;
              ctx.stroke();
              ctx.setLineDash([]);
            }
            continue;
          }

          ctx.beginPath();
          rotatedPts.forEach((p, idx) => {
            const pr = project(p);
            if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
            else ctx.lineTo(pr.sx, pr.sy);
          });
          ctx.closePath();

          if (!isFront) {
            ctx.fillStyle = dark ? 'oklch(0.18 0.015 250 / 0.86)' : 'oklch(0.955 0.01 245 / 0.88)';
            ctx.strokeStyle = dark ? 'rgb(255 255 255 / 0.12)' : 'rgb(15 23 42 / 0.12)';
            ctx.lineWidth = 0.8;
            ctx.fill();
            ctx.stroke();
            continue;
          }

          const colors = getTileColors(tile.tone, dark, isHighlighted);
          ctx.fillStyle = colors.fill;
          ctx.strokeStyle = colors.stroke;
          ctx.lineWidth = isHighlighted ? 1.6 : 1.0;
          ctx.fill();
          ctx.stroke();

          if (rotatedCenter.z > 0.48) {
            const cProj = project(rotatedCenter);
            const tooClose = nextScreenCenters.some(
              (prev) => Math.abs(prev.sx - cProj.sx) < 42 && Math.abs(prev.sy - cProj.sy) < 14
            );
            if (!tooClose) {
              nextScreenCenters.push({
                glyph: tile.glyph,
                desc: tile.desc,
                sx: cProj.sx,
                sy: cProj.sy,
                z: rotatedCenter.z
              });
              ctx.save();
              ctx.font = `500 ${Math.round(7.6 * cProj.scale)}px "IBM Plex Mono", monospace`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = colors.ink;
              ctx.fillText(tile.glyph, cProj.sx, cProj.sy);
              ctx.restore();
            }
          }
        }

        // 4 Floating Crown Pieces Snapping Into the Open Commons Globe
        for (const item of drawableItems) {
          const { tile } = item;
          if (!tile.floatingOffset) continue;

          const wave = reducedMotion ? 0 : Math.sin(time * 1.05 + tile.col * 1.3) * 0.034;
          const lift = tile.floatingOffset + wave;
          const verticalLift = -0.09;

          const floatPts = item.surfacePts.map((pt) =>
            rotatePoint({ x: pt.x * lift, y: pt.y * lift + verticalLift, z: pt.z * lift }, yaw, pitch, roll)
          );
          const floatCenter = rotatePoint(
            { x: item.centerPt.x * lift, y: item.centerPt.y * lift + verticalLift, z: item.centerPt.z * lift },
            yaw,
            pitch,
            roll
          );

          const socketProj = project(item.rotatedCenter);
          const floatProj = project(floatCenter);
          const colors = getTileColors(tile.tone, dark, false);
          const beamStroke = tile.tone === 'rose' ? 'oklch(0.60 0.145 352)' : 'oklch(0.54 0.145 235)';

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(floatProj.sx, floatProj.sy);
          ctx.lineTo(socketProj.sx, socketProj.sy);
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = beamStroke;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();

          ctx.beginPath();
          floatPts.forEach((p, idx) => {
            const pr = project(p);
            if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
            else ctx.lineTo(pr.sx, pr.sy);
          });
          ctx.closePath();
          ctx.fillStyle = colors.fill;
          ctx.strokeStyle = beamStroke;
          ctx.lineWidth = 1.35;
          ctx.fill();
          ctx.stroke();

          nextScreenCenters.push({
            glyph: tile.glyph,
            desc: tile.desc,
            sx: floatProj.sx,
            sy: floatProj.sy,
            z: 2.0
          });

          ctx.save();
          ctx.font = '500 8px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = colors.ink;
          ctx.fillText(tile.glyph, floatProj.sx, floatProj.sy);
          ctx.restore();
        }

        screenCentersRef.current = nextScreenCenters;
        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [size, isDark]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragState.current.dragging = true;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    if (dragState.current.dragging) {
      const dx = e.clientX - dragState.current.lastX;
      const dy = e.clientY - dragState.current.lastY;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      dragState.current.yaw += dx * 0.0085;
      dragState.current.pitch = Math.max(-0.58, Math.min(0.68, dragState.current.pitch + dy * 0.0085));
      return;
    }

    let best: { glyph: string; desc: string; dist: number } | null = null;
    for (const c of screenCentersRef.current) {
      const d = Math.hypot(c.sx - lx, c.sy - ly);
      if (d < 22 && (!best || d < best.dist)) {
        best = { glyph: c.glyph, desc: c.desc, dist: d };
      }
    }
    setHoveredGlyph(best ? { glyph: best.glyph, desc: best.desc } : null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragState.current.dragging = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => setHoveredGlyph(null)}
        aria-label="Interactive 3D puzzle globe showing everyday business pieces like payroll, databases, routing, and robotics fitting together as free open-source building blocks"
        role="img"
        className="cursor-grab rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] active:cursor-grabbing touch-none"
      />
      <p className="mt-2 min-h-[22px] text-center text-[13px] text-[var(--ink-muted)]">
        {hoveredGlyph ? (
          <span>
            <strong className="font-medium text-[var(--ink-primary)]">{hoveredGlyph.glyph}:</strong>{' '}
            {hoveredGlyph.desc}
          </span>
        ) : (
          'Drag the puzzle globe to spin, or point at any piece.'
        )}
      </p>
    </div>
  );
};
