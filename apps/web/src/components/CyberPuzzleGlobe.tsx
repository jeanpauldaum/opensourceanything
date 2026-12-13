import React, { useEffect, useRef, useState } from 'react';

interface CyberPuzzleGlobeProps {
  highlightedPillarIndex: number | null;
  size?: number;
  verifiedCount?: number;
  localGpuHours?: number;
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
  lockPct?: number;
}

const TILE_CATALOG: [string, string][] = [
  ['ROS2', 'Open robotic kinematics & SLAM'],
  ['SQL', 'ACID relational storage engines'],
  ['RISC-V', 'Royalty-free open silicon ISA'],
  ['STEP', 'ISO 10303 open 3D CAD geometry'],
  ['XBRL', 'Public SEC balance-sheet telemetry'],
  ['15-T', 'Statutory payroll tax brackets'],
  ['POSIX', 'Portable operating system standard'],
  ['LINUX', 'Sovereign kernel infrastructure'],
  ['ONNX', 'Open neural weight execution graph'],
  ['CAN', 'ISO 11898 / 11783 machine bus'],
  ['VRP', 'Capacitated fleet routing solver'],
  ['SLAM', 'LiDAR simultaneous localization'],
  ['MIT', 'Permissive zero-royalty code commons'],
  ['FHIR', 'Open clinical & claims data exchange'],
  ['ACH', 'Direct NACHA bank clearing batches'],
  ['GNSS', 'Centimeter RTK satellite guidance'],
  ['CAD', 'Parametric open mechanical assemblies'],
  ['ACID', 'Deterministic double-entry ledgers'],
  ['WASM', 'Sandboxed portable client compute'],
  ['OR', 'Operations research constraint solvers'],
  ['BOM', 'Open supply-chain bill of materials'],
  ['DAG', 'Dependency-free workflow execution'],
  ['EDGAR', 'Public corporate disclosure filings'],
  ['LLAMA', 'Local open-weight sovereign inference'],
  ['FEFO', 'Cold-chain expiry warehouse logic'],
  ['J1939', 'Open heavy-duty vehicle diagnostics'],
  ['NTRIP', 'Cooperative RTK base-station mesh'],
  ['GCODE', 'Open CNC laser & mill toolpaths'],
  ['MODBUS', 'Open industrial PLC & grid telemetry'],
  ['OIDC', 'Federated zero-lock-in identity'],
  ['FSMA', 'Automated food-safety cold logging'],
  ['NACHA', 'Sovereign direct-deposit settlement'],
  ['APACHE', 'Patent-safe permissive commons'],
  ['OPEN', 'Zero-marginal-cost public primitives'],
  ['PLC', 'Open IEC 61131 industrial control'],
  ['RTOS', 'Deterministic real-time microcontrollers'],
  ['SPDX', 'Cryptographic software provenance'],
  ['SCIM', 'Open directory provisioning'],
  ['DCO', 'Signed clean-room origin certificate'],
  ['QUIC', 'Low-latency encrypted transport'],
  ['GRPC', 'Schema-first service contracts'],
  ['QWEN', 'Local consumer-GPU code synthesis'],
  ['K8S', 'Self-hosted workload orchestration'],
  ['USPTO', 'Expired public-domain utility patents'],
  ['HAL', 'Hardware abstraction drivers'],
  ['PWM', 'Proportional hydraulic valve control'],
  ['IMU', '9-DOF inertial tilt compensation'],
  ['LIDAR', 'Sub-zero autonomous pallet sensing'],
  ['LO-RA', 'Long-range open telemetry mesh'],
  ['MES', 'Open factory execution scheduling']
];

const ROWS = 5;
const COLS = 10;

function buildPuzzleTiles(): TileDef[] {
  const tiles: TileDef[] = [];
  let idx = 0;
  const latBands = [75, 46, 15, -15, -45, -73];

  for (let r = 0; r < ROWS; r++) {
    const lat0 = (latBands[r] * Math.PI) / 180;
    const lat1 = (latBands[r + 1] * Math.PI) / 180;

    for (let c = 0; c < COLS; c++) {
      const lon0 = ((c * 36 - 180) * Math.PI) / 180;
      const lon1 = (((c + 1) * 36 - 180) * Math.PI) / 180;

      // Wikipedia's signature unfinished upper-crown jigsaw cutaway
      const isUpperCutaway =
        (r === 0 && (c === 1 || c === 2 || c === 3 || c === 7 || c === 8)) ||
        (r === 1 && (c === 2 || c === 3));

      let floatingOffset: number | undefined;
      let lockPct: number | undefined;
      let customGlyph: [string, string] | undefined;

      if (r === 0 && c === 2) {
        floatingOffset = 1.38;
        lockPct = 94;
        customGlyph = ['LLAMA', 'Local open-weight GPU inference snapping in'];
      } else if (r === 1 && c === 3) {
        floatingOffset = 1.3;
        lockPct = 88;
        customGlyph = ['ROS2', 'Physical supply-chain robotics blueprint'];
      } else if (r === 0 && c === 8) {
        floatingOffset = 1.27;
        lockPct = 91;
        customGlyph = ['EDGAR', 'SEC 10-K & expired patent clean-room feed'];
      } else if (r === 0 && c === 1) {
        floatingOffset = 1.33;
        lockPct = 79;
        customGlyph = ['RISC-V', 'Open silicon & sovereign hardware BOM'];
      }

      const [glyph, desc] = customGlyph || TILE_CATALOG[idx % TILE_CATALOG.length];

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
        lockPct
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

/**
 * Generates pronounced interlocking rounded jigsaw tabs & sockets along each spherical plate edge
 */
function sampleJigsawTileBoundary(tile: TileDef, radius: number): Vec3[] {
  const pts: Vec3[] = [];
  const dLat = tile.lat1 - tile.lat0;
  const dLon = tile.lon1 - tile.lon0;
  const tabLat = Math.abs(dLat) * 0.175;
  const tabLon = Math.abs(dLon) * 0.175;

  const pushSph = (lat: number, lon: number) => pts.push(sphToCart(lat, lon, radius));
  const steps = 12;

  const neckPinch = (local: number) => {
    const bulb = Math.sin(local * Math.PI);
    const shoulder = Math.sin(local * Math.PI * 3) * 0.18;
    return bulb - shoulder;
  };

  // Top edge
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

  // Right edge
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

  // Bottom edge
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

  // Left edge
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
  size = 360,
  verifiedCount = 10,
  localGpuHours = 13.8
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const highlightRef = useRef<number | null>(highlightedPillarIndex);
  highlightRef.current = highlightedPillarIndex;

  const [hoveredGlyph, setHoveredGlyph] = useState<{ glyph: string; desc: string } | null>(null);
  const screenCentersRef = useRef<{ glyph: string; desc: string; sx: number; sy: number; z: number }[]>([]);

  const dragState = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    yaw: 0.44,
    pitch: 0.24,
    autoVelocity: 0.0042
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

    const drawCornerBrackets = (w: number, h: number) => {
      const m = 10;
      const len = 14;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(m, m + len);
      ctx.lineTo(m, m);
      ctx.lineTo(m + len, m);
      ctx.moveTo(w - m - len, m);
      ctx.lineTo(w - m, m);
      ctx.lineTo(w - m, m + len);
      ctx.moveTo(m, h - m - len);
      ctx.lineTo(m, h - m);
      ctx.lineTo(m + len, h - m);
      ctx.moveTo(w - m - len, h - m);
      ctx.lineTo(w - m, h - m);
      ctx.lineTo(w - m, h - m - len);
      ctx.stroke();
    };

    const renderFrame = () => {
      if (isVisible) {
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        drawCornerBrackets(size, size);

        const cx = size / 2;
        const cy = size / 2 + 12;
        const R = size * 0.325;
        const focal = size * 1.42;
        const roll = -0.19;

        if (!dragState.current.dragging && !reducedMotion) {
          dragState.current.yaw += dragState.current.autoVelocity;
          time += 0.032;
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

        // Outer HUD degree ring & orbital loop
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.18, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        for (let deg = 0; deg < 360; deg += 15) {
          const rad = ((deg - time * 8) * Math.PI) / 180;
          const inner = deg % 45 === 0 ? R * 1.13 : R * 1.16;
          const outer = R * 1.195;
          ctx.beginPath();
          ctx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
          ctx.lineTo(Math.cos(rad) * outer, Math.sin(rad) * outer);
          ctx.strokeStyle = deg % 45 === 0 ? 'rgba(16, 245, 160, 0.48)' : 'rgba(34, 211, 238, 0.18)';
          ctx.lineWidth = deg % 45 === 0 ? 1.3 : 0.8;
          ctx.stroke();
        }

        ctx.rotate(-0.24);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.26, R * 0.38, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();

        // Inner sovereign core reactor + geodesic lattice (visible through missing crown sockets!)
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 245, 160, 0.08)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        ctx.lineWidth = 0.9;
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.26)';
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
              ctx.fillStyle = 'rgba(16, 245, 160, 0.06)';
              ctx.fill();
              ctx.setLineDash([3, 3]);
              ctx.strokeStyle = 'rgba(16, 245, 160, 0.58)';
              ctx.lineWidth = 1.2;
              ctx.stroke();
              ctx.setLineDash([]);

              const sp = project(rotatedCenter);
              ctx.beginPath();
              ctx.arc(sp.sx, sp.sy, 2.4, 0, Math.PI * 2);
              ctx.fillStyle = '#10f5a0';
              ctx.fill();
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
            ctx.fillStyle = 'rgba(12, 20, 38, 0.82)';
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.24)';
            ctx.lineWidth = 0.85;
            ctx.fill();
            ctx.stroke();
            continue;
          }

          const light = Math.max(0, rotatedCenter.z * 0.78 - rotatedCenter.y * 0.34 + rotatedCenter.x * 0.18);
          if (isHighlighted) {
            ctx.fillStyle = `rgba(6, 68, 84, ${0.9 + light * 0.1})`;
            ctx.strokeStyle = '#10f5a0';
            ctx.lineWidth = 1.9;
          } else {
            const isAccentTile = (tile.row + tile.col) % 5 === 0;
            const baseR = Math.round((isAccentTile ? 8 : 11) + light * 18);
            const baseG = Math.round((isAccentTile ? 30 : 21) + light * 38);
            const baseB = Math.round((isAccentTile ? 48 : 38) + light * 58);
            ctx.fillStyle = `rgba(${baseR}, ${baseG}, ${baseB}, 0.95)`;
            ctx.strokeStyle = isAccentTile
              ? `rgba(16, 245, 160, ${0.36 + light * 0.44})`
              : `rgba(34, 211, 238, ${0.38 + light * 0.48})`;
            ctx.lineWidth = 1.15;
          }

          ctx.fill();
          ctx.stroke();

          if (rotatedCenter.z > 0.18) {
            const cProj = project(rotatedCenter);
            nextScreenCenters.push({
              glyph: tile.glyph,
              desc: tile.desc,
              sx: cProj.sx,
              sy: cProj.sy,
              z: rotatedCenter.z
            });
            const alpha = Math.min(1, (rotatedCenter.z - 0.18) * 1.65);
            ctx.save();
            ctx.font = `600 ${Math.round(8.6 * cProj.scale)}px "IBM Plex Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = isHighlighted
              ? `rgba(16, 245, 160, ${alpha})`
              : `rgba(224, 242, 254, ${alpha * 0.93})`;
            ctx.fillText(tile.glyph, cProj.sx, cProj.sy);
            ctx.restore();
          }
        }

        // 4 Floating Crown Pieces + Assembly Laser Beams + Photon Compute Packets
        for (const item of drawableItems) {
          const { tile } = item;
          if (!tile.floatingOffset) continue;

          const wave = reducedMotion ? 0 : Math.sin(time * 1.2 + tile.col * 1.3) * 0.045;
          const lift = tile.floatingOffset + wave;
          const verticalLift = -0.1;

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

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(floatProj.sx, floatProj.sy);
          ctx.lineTo(socketProj.sx, socketProj.sy);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.36)';
          ctx.lineWidth = 2.6;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(floatProj.sx, floatProj.sy);
          ctx.lineTo(socketProj.sx, socketProj.sy);
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = '#10f5a0';
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.setLineDash([]);

          if (!reducedMotion) {
            const packetT = (time * 0.55 + tile.col * 0.27) % 1;
            const px = floatProj.sx + (socketProj.sx - floatProj.sx) * packetT;
            const py = floatProj.sy + (socketProj.sy - floatProj.sy) * packetT;
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = '#10f5a0';
            ctx.fill();
          }
          ctx.restore();

          ctx.beginPath();
          floatPts.forEach((p, idx) => {
            const pr = project(p);
            if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
            else ctx.lineTo(pr.sx, pr.sy);
          });
          ctx.closePath();
          ctx.fillStyle = 'rgba(6, 58, 74, 0.94)';
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 1.75;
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
          ctx.font = '600 9.5px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#10f5a0';
          ctx.fillText(tile.glyph, floatProj.sx, floatProj.sy);

          ctx.font = '500 7.5px "IBM Plex Mono", monospace';
          ctx.fillStyle = 'rgba(34, 211, 238, 0.92)';
          ctx.fillText(`SYNC ${tile.lockPct ?? 90}%`, floatProj.sx, floatProj.sy - 15);
          ctx.restore();
        }

        // Top HUD telemetry overlay inside canvas corners
        ctx.save();
        ctx.font = '500 9px "IBM Plex Mono", monospace';
        ctx.fillStyle = 'rgba(34, 211, 238, 0.82)';
        ctx.textAlign = 'left';
        ctx.fillText('OSA.COMMONS // SPHERE_v1', 18, 22);
        ctx.fillStyle = 'rgba(16, 245, 160, 0.88)';
        ctx.textAlign = 'right';
        ctx.fillText(`43/50 PLATES · ${verifiedCount} QUORUM`, size - 18, 22);
        ctx.restore();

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
  }, [size, verifiedCount]);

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
    <div className="relative flex flex-col items-center justify-center select-none">
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => setHoveredGlyph(null)}
        aria-label="Interactive 3D Cyberpunk OpenSourceAnything Wikipedia-style Puzzle Globe showing open-source primitives locking into the global economy"
        role="img"
        className="cursor-grab rounded-2xl border border-cyan-500/25 bg-slate-950/85 shadow-xl active:cursor-grabbing touch-none"
      />
      <div className="mt-2 flex w-full max-w-[360px] items-center justify-between rounded-lg border border-cyan-500/35 bg-slate-950/95 px-3 py-1.5 font-mono text-[10px]">
        {hoveredGlyph ? (
          <div className="truncate text-emerald-300">
            <span className="font-bold text-cyan-300">[{hoveredGlyph.glyph}]</span> {hoveredGlyph.desc}
          </div>
        ) : (
          <div className="truncate text-cyan-300/90">
            DRAG SPHERE · HOVER TILES · {localGpuHours.toFixed(1)} LOCAL GPU HRS
          </div>
        )}
      </div>
    </div>
  );
};
