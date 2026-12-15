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

function sphWrite(out: Float64Array, offset: number, lat: number, lon: number, radius: number): void {
  const cosLat = Math.cos(lat);
  out[offset] = radius * cosLat * Math.sin(lon);
  out[offset + 1] = -radius * Math.sin(lat);
  out[offset + 2] = radius * cosLat * Math.cos(lon);
}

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

function sampleJigsawTileFlat(tile: TileDef, radius: number): Float64Array {
  const coords: number[] = [];
  const dLat = tile.lat1 - tile.lat0;
  const dLon = tile.lon1 - tile.lon0;
  const tabLat = Math.abs(dLat) * 0.165;
  const tabLon = Math.abs(dLon) * 0.165;
  const steps = 12;

  const pushSph = (lat: number, lon: number) => {
    const cosLat = Math.cos(lat);
    coords.push(radius * cosLat * Math.sin(lon), -radius * Math.sin(lat), radius * cosLat * Math.cos(lon));
  };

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

  return Float64Array.from(coords);
}

interface PrecomputedTile {
  tile: TileDef;
  surfaceXYZ: Float64Array;
  cx: number;
  cy: number;
  cz: number;
}

const PRECOMPUTED_TILES: PrecomputedTile[] = buildPuzzleTiles().map((t) => {
  const tmp = new Float64Array(3);
  sphWrite(tmp, 0, (t.lat0 + t.lat1) / 2, (t.lon0 + t.lon1) / 2, 1.02);
  return {
    tile: t,
    surfaceXYZ: sampleJigsawTileFlat(t, 1.0),
    cx: tmp[0],
    cy: tmp[1],
    cz: tmp[2]
  };
});

function buildWireframePolylines(): Float64Array[] {
  const polylines: Float64Array[] = [];
  for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
    const latRad = (latDeg * Math.PI) / 180;
    const arr = new Float64Array(37 * 3);
    let o = 0;
    for (let lonDeg = -180; lonDeg <= 180; lonDeg += 10) {
      sphWrite(arr, o, latRad, (lonDeg * Math.PI) / 180, 0.93);
      o += 3;
    }
    polylines.push(arr);
  }
  for (let lonDeg = -180; lonDeg < 180; lonDeg += 36) {
    const lonRad = (lonDeg * Math.PI) / 180;
    const arr = new Float64Array(16 * 3);
    let o = 0;
    for (let latDeg = -75; latDeg <= 75; latDeg += 10) {
      sphWrite(arr, o, (latDeg * Math.PI) / 180, lonRad, 0.93);
      o += 3;
    }
    polylines.push(arr);
  }
  return polylines;
}

const WIREFRAME_POLYLINES = buildWireframePolylines();

function getTileColors(tone: TileDef['tone'], dark: boolean, highlighted: boolean) {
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
  const hoveredGlyphNameRef = useRef<string | null>(null);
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

    const tileCount = PRECOMPUTED_TILES.length;
    const tileOrder = new Int32Array(tileCount);
    const tileCenterRot = new Float64Array(tileCount * 3);

    const roll = -0.18;
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);

    const renderFrame = () => {
      if (isVisible) {
        const dark = isDarkRef.current;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2 - 2;
        const R = size * 0.335;
        const focal = size * 1.45;
        const perspZFactor = R * 0.44;

        if (!dragState.current.dragging && !reducedMotion) {
          dragState.current.yaw += dragState.current.autoVelocity;
          time += 0.026;
        }

        const yaw = dragState.current.yaw;
        const pitch = dragState.current.pitch;
        const cyaw = Math.cos(yaw);
        const syaw = Math.sin(yaw);
        const cp = Math.cos(pitch);
        const sp = Math.sin(pitch);

        const m00 = cyaw * cr - sp * syaw * sr;
        const m01 = -cp * sr;
        const m02 = syaw * cr + sp * cyaw * sr;
        const m10 = cyaw * sr + sp * syaw * cr;
        const m11 = cp * cr;
        const m12 = syaw * sr - sp * cyaw * cr;
        const m20 = -cp * syaw;
        const m21 = sp;
        const m22 = cp * cyaw;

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

        ctx.lineWidth = 0.85;
        ctx.strokeStyle = dark ? 'rgb(255 255 255 / 0.16)' : 'rgb(15 23 42 / 0.14)';
        for (let w = 0; w < WIREFRAME_POLYLINES.length; w++) {
          const line = WIREFRAME_POLYLINES[w];
          ctx.beginPath();
          for (let o = 0; o < line.length; o += 3) {
            const x = line[o];
            const y = line[o + 1];
            const z = line[o + 2];
            const rx = m00 * x + m01 * y + m02 * z;
            const ry = m10 * x + m11 * y + m12 * z;
            const rz = m20 * x + m21 * y + m22 * z;
            const persp = focal / (focal - rz * perspZFactor);
            const sx = cx + rx * R * persp;
            const sy = cy + ry * R * persp;
            if (o === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }

        for (let i = 0; i < tileCount; i++) {
          const item = PRECOMPUTED_TILES[i];
          const base = i * 3;
          tileCenterRot[base] = m00 * item.cx + m01 * item.cy + m02 * item.cz;
          tileCenterRot[base + 1] = m10 * item.cx + m11 * item.cy + m12 * item.cz;
          tileCenterRot[base + 2] = m20 * item.cx + m21 * item.cy + m22 * item.cz;
          tileOrder[i] = i;
        }

        tileOrder.sort((ia, ib) => tileCenterRot[ia * 3 + 2] - tileCenterRot[ib * 3 + 2]);

        const activePillar = highlightRef.current;
        const nextScreenCenters: { glyph: string; desc: string; sx: number; sy: number; z: number }[] = [];

        const traceSurfacePath = (xyz: Float64Array, scale: number, yShift: number) => {
          ctx.beginPath();
          for (let o = 0; o < xyz.length; o += 3) {
            const x = xyz[o] * scale;
            const y = xyz[o + 1] * scale + yShift;
            const z = xyz[o + 2] * scale;
            const rx = m00 * x + m01 * y + m02 * z;
            const ry = m10 * x + m11 * y + m12 * z;
            const rz = m20 * x + m21 * y + m22 * z;
            const persp = focal / (focal - rz * perspZFactor);
            const sx = cx + rx * R * persp;
            const sy = cy + ry * R * persp;
            if (o === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
        };

        for (let ord = 0; ord < tileCount; ord++) {
          const idx = tileOrder[ord];
          const item = PRECOMPUTED_TILES[idx];
          const { tile, surfaceXYZ } = item;
          const base = idx * 3;
          const rcx = tileCenterRot[base];
          const rcy = tileCenterRot[base + 1];
          const rcz = tileCenterRot[base + 2];
          const isFront = rcz >= -0.06;
          const isHighlighted = activePillar !== null && tile.pillarIndex === activePillar;

          if (tile.missing) {
            if (isFront) {
              traceSurfacePath(surfaceXYZ, 1.0, 0.0);
              ctx.setLineDash([2, 3]);
              ctx.strokeStyle =
                tile.tone === 'rose' ? 'oklch(0.62 0.14 352)' : 'oklch(0.55 0.14 235)';
              ctx.lineWidth = 1.1;
              ctx.stroke();
              ctx.setLineDash([]);
            }
            continue;
          }

          traceSurfacePath(surfaceXYZ, 1.0, 0.0);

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

          if (rcz > 0.48) {
            const cPersp = focal / (focal - rcz * perspZFactor);
            const csx = cx + rcx * R * cPersp;
            const csy = cy + rcy * R * cPersp;
            let tooClose = false;
            for (let k = 0; k < nextScreenCenters.length; k++) {
              const prev = nextScreenCenters[k];
              if (Math.abs(prev.sx - csx) < 42 && Math.abs(prev.sy - csy) < 14) {
                tooClose = true;
                break;
              }
            }
            if (!tooClose) {
              nextScreenCenters.push({
                glyph: tile.glyph,
                desc: tile.desc,
                sx: csx,
                sy: csy,
                z: rcz
              });
              ctx.font = `500 ${Math.round(7.6 * cPersp)}px "IBM Plex Mono", monospace`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = colors.ink;
              ctx.fillText(tile.glyph, csx, csy);
            }
          }
        }

        for (let ord = 0; ord < tileCount; ord++) {
          const idx = tileOrder[ord];
          const item = PRECOMPUTED_TILES[idx];
          const { tile, surfaceXYZ } = item;
          if (!tile.floatingOffset) continue;

          const wave = reducedMotion ? 0 : Math.sin(time * 1.05 + tile.col * 1.3) * 0.034;
          const lift = tile.floatingOffset + wave;
          const verticalLift = -0.09;

          const fcx0 = item.cx * lift;
          const fcy0 = item.cy * lift + verticalLift;
          const fcz0 = item.cz * lift;
          const frcx = m00 * fcx0 + m01 * fcy0 + m02 * fcz0;
          const frcy = m10 * fcx0 + m11 * fcy0 + m12 * fcz0;
          const frcz = m20 * fcx0 + m21 * fcy0 + m22 * fcz0;

          const base = idx * 3;
          const sPersp = focal / (focal - tileCenterRot[base + 2] * perspZFactor);
          const socketSx = cx + tileCenterRot[base] * R * sPersp;
          const socketSy = cy + tileCenterRot[base + 1] * R * sPersp;

          const fPersp = focal / (focal - frcz * perspZFactor);
          const floatSx = cx + frcx * R * fPersp;
          const floatSy = cy + frcy * R * fPersp;

          const colors = getTileColors(tile.tone, dark, false);
          const beamStroke = tile.tone === 'rose' ? 'oklch(0.60 0.145 352)' : 'oklch(0.54 0.145 235)';

          ctx.beginPath();
          ctx.moveTo(floatSx, floatSy);
          ctx.lineTo(socketSx, socketSy);
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = beamStroke;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.setLineDash([]);

          traceSurfacePath(surfaceXYZ, lift, verticalLift);
          ctx.fillStyle = colors.fill;
          ctx.strokeStyle = beamStroke;
          ctx.lineWidth = 1.35;
          ctx.fill();
          ctx.stroke();

          nextScreenCenters.push({
            glyph: tile.glyph,
            desc: tile.desc,
            sx: floatSx,
            sy: floatSy,
            z: 2.0
          });

          ctx.font = '500 8px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = colors.ink;
          ctx.fillText(tile.glyph, floatSx, floatSy);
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
    const nextName = best ? best.glyph : null;
    if (nextName !== hoveredGlyphNameRef.current) {
      hoveredGlyphNameRef.current = nextName;
      setHoveredGlyph(best ? { glyph: best.glyph, desc: best.desc } : null);
    }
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
        onPointerLeave={() => {
          if (hoveredGlyphNameRef.current !== null) {
            hoveredGlyphNameRef.current = null;
            setHoveredGlyph(null);
          }
        }}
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
