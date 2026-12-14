import React, { useEffect, useRef, useState } from 'react';

interface CyberPuzzleGlobeProps {
  highlightedPillarIndex: number | null;
  size?: number;
  verifiedCount?: number;
  localGpuHours?: number;
  isDark?: boolean;
}

// 10 Categorical USAFacts + Apple civic colours matching the 10 radial industry pillars
export const PILLAR_ACCENTS: {
  stroke: string;
  fillLight: string;
  fillDark: string;
  dot: string;
}[] = [
  // Left 0..4
  { stroke: '#0071e3', fillLight: '#d8edff', fillDark: 'rgba(0,113,227,0.28)', dot: '#0071e3' }, // Enterprise SaaS
  { stroke: '#7f2fc0', fillLight: '#efe6fe', fillDark: 'rgba(127,47,192,0.28)', dot: '#7f2fc0' }, // Payroll & Tax
  { stroke: '#091baa', fillLight: '#dfe5ff', fillDark: 'rgba(9,27,170,0.34)', dot: '#091baa' }, // Credit & Ratings
  { stroke: '#e1197a', fillLight: '#ffe0ef', fillDark: 'rgba(225,25,122,0.28)', dot: '#e1197a' }, // Healthcare EDI
  { stroke: '#b64400', fillLight: '#ffe9d6', fillDark: 'rgba(182,68,0,0.28)', dot: '#b64400' }, // Creative & Comms
  // Right 5..9
  { stroke: '#015341', fillLight: '#dcf5ec', fillDark: 'rgba(0,216,146,0.24)', dot: '#015341' }, // Precision Ag
  { stroke: '#1b8a5a', fillLight: '#e3f9ed', fillDark: 'rgba(27,138,90,0.26)', dot: '#1b8a5a' }, // Cold-Chain
  { stroke: '#2563eb', fillLight: '#e0eeff', fillDark: 'rgba(37,99,235,0.26)', dot: '#2563eb' }, // Fulfillment
  { stroke: '#810831', fillLight: '#f9e1ea', fillDark: 'rgba(129,8,49,0.32)', dot: '#810831' }, // Materials & CNC
  { stroke: '#c25e00', fillLight: '#fff0d4', fillDark: 'rgba(194,94,0,0.28)', dot: '#c25e00' }  // Energy & Grid
];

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
  crownAccentIdx?: number;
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

      const isUpperCutaway =
        (r === 0 && (c === 1 || c === 2 || c === 3 || c === 7 || c === 8)) ||
        (r === 1 && (c === 2 || c === 3));

      let floatingOffset: number | undefined;
      let lockPct: number | undefined;
      let customGlyph: [string, string] | undefined;
      let crownAccentIdx: number | undefined;

      if (r === 0 && c === 2) {
        floatingOffset = 1.36;
        lockPct = 94;
        crownAccentIdx = 0; // Apple/USAFacts Cobalt-Sky (#0071e3 / #d8edff)
        customGlyph = ['LLAMA', 'Local open-weight GPU inference solution'];
      } else if (r === 1 && c === 3) {
        floatingOffset = 1.29;
        lockPct = 88;
        crownAccentIdx = 5; // Forest-Mint (#015341 / #dcf5ec)
        customGlyph = ['ROS2', 'Physical supply-chain robotics blueprint'];
      } else if (r === 0 && c === 8) {
        floatingOffset = 1.26;
        lockPct = 91;
        crownAccentIdx = 1; // Civic Violet (#7f2fc0 / #efe6fe)
        customGlyph = ['EDGAR', 'Audited SEC 10-K & expired patent feed'];
      } else if (r === 0 && c === 1) {
        floatingOffset = 1.32;
        lockPct = 79;
        crownAccentIdx = 3; // Civic Magenta (#e1197a / #ffe0ef)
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
        lockPct,
        crownAccentIdx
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
  const tabLat = Math.abs(dLat) * 0.17;
  const tabLon = Math.abs(dLon) * 0.17;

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
  size = 360,
  verifiedCount = 13,
  localGpuHours = 14.0,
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
    pitch: 0.24,
    autoVelocity: 0.0036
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

    const renderFrame = () => {
      if (isVisible) {
        const dark = isDarkRef.current;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        // Subtle CAD corner ticks
        const m = 13;
        const len = 9;
        ctx.strokeStyle = dark ? '#303235' : 'rgba(29, 29, 31, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(m, m + len);
        ctx.lineTo(m, m);
        ctx.lineTo(m + len, m);
        ctx.moveTo(size - m - len, m);
        ctx.lineTo(size - m, m);
        ctx.lineTo(size - m, m + len);
        ctx.moveTo(m, size - m - len);
        ctx.lineTo(m, size - m);
        ctx.lineTo(m + len, size - m);
        ctx.moveTo(size - m - len, size - m);
        ctx.lineTo(size - m, size - m);
        ctx.lineTo(size - m, size - m - len);
        ctx.stroke();

        const cx = size / 2;
        const cy = size / 2 + 12;
        const R = size * 0.322;
        const focal = size * 1.44;
        const roll = -0.19;

        if (!dragState.current.dragging && !reducedMotion) {
          dragState.current.yaw += dragState.current.autoVelocity;
          time += 0.028;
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

        // Datum compass ring with civic 4-color cardinal ticks (Cobalt, Magenta, Forest, Violet)
        const cardinalColors = ['#0071e3', '#e1197a', '#015341', '#7f2fc0'];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.17, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? '#1f2124' : 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        for (let deg = 0; deg < 360; deg += 15) {
          const rad = ((deg - time * 6) * Math.PI) / 180;
          const inner = deg % 45 === 0 ? R * 1.125 : R * 1.155;
          const outer = R * 1.188;
          ctx.beginPath();
          ctx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
          ctx.lineTo(Math.cos(rad) * outer, Math.sin(rad) * outer);
          if (deg % 90 === 0) {
            ctx.strokeStyle = cardinalColors[(deg / 90) % 4];
            ctx.lineWidth = 1.6;
          } else {
            ctx.strokeStyle = dark ? '#303235' : 'rgba(0, 0, 0, 0.14)';
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }

        ctx.rotate(-0.24);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.25, R * 0.37, 0, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? 'rgba(222, 222, 222, 0.14)' : 'rgba(0, 113, 227, 0.22)';
        ctx.setLineDash([3, 5]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Inner geodesic CAD wireframe core
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#0071e3';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.2, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? '#303235' : 'rgba(0, 113, 227, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        ctx.lineWidth = 0.85;
        ctx.strokeStyle = dark ? 'rgba(222, 222, 222, 0.15)' : 'rgba(29, 29, 31, 0.15)';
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
          const pillarColor = PILLAR_ACCENTS[tile.pillarIndex % PILLAR_ACCENTS.length];
          const isHighlighted = activePillar !== null && tile.pillarIndex === activePillar;

          if (tile.missing) {
            if (isFront) {
              const socketColor =
                tile.crownAccentIdx !== undefined
                  ? PILLAR_ACCENTS[tile.crownAccentIdx].stroke
                  : '#0071e3';
              ctx.beginPath();
              rotatedPts.forEach((p, idx) => {
                const pr = project(p);
                if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
              });
              ctx.closePath();
              ctx.setLineDash([2, 3]);
              ctx.strokeStyle = socketColor;
              ctx.lineWidth = 1.1;
              ctx.stroke();
              ctx.setLineDash([]);

              const sp = project(rotatedCenter);
              ctx.beginPath();
              ctx.arc(sp.sx, sp.sy, 2.1, 0, Math.PI * 2);
              ctx.fillStyle = socketColor;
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
            ctx.fillStyle = dark ? 'rgba(19, 21, 25, 0.86)' : 'rgba(232, 232, 237, 0.86)';
            ctx.strokeStyle = dark ? '#25282c' : 'rgba(0, 0, 0, 0.14)';
            ctx.lineWidth = 0.8;
            ctx.fill();
            ctx.stroke();
            continue;
          }

          const light = Math.max(0, rotatedCenter.z * 0.78 - rotatedCenter.y * 0.34 + rotatedCenter.x * 0.18);
          // Give selected accent tiles on the sphere subtle pastel Apple/USAFacts tinting even at rest!
          const isSubtleTintedTile = (tile.row * 3 + tile.col) % 6 === 0;

          if (isHighlighted) {
            ctx.fillStyle = dark ? pillarColor.fillDark : pillarColor.fillLight;
            ctx.strokeStyle = pillarColor.stroke;
            ctx.lineWidth = 1.65;
          } else if (dark) {
            const lum = Math.round(19 + light * 19);
            ctx.fillStyle = isSubtleTintedTile ? pillarColor.fillDark : `rgba(${lum}, ${lum + 2}, ${lum + 6}, 0.96)`;
            ctx.strokeStyle = isSubtleTintedTile ? pillarColor.stroke : `rgba(163, 164, 165, ${0.22 + light * 0.32})`;
            ctx.lineWidth = 1.05;
          } else if (isSubtleTintedTile) {
            ctx.fillStyle = pillarColor.fillLight;
            ctx.strokeStyle = pillarColor.stroke;
            ctx.lineWidth = 1.1;
          } else {
            const rCh = Math.round(238 + light * 16);
            const gCh = Math.round(238 + light * 16);
            const bCh = Math.round(241 + light * 13);
            ctx.fillStyle = `rgba(${rCh}, ${gCh}, ${bCh}, 0.97)`;
            ctx.strokeStyle = `rgba(29, 29, 31, ${0.18 + light * 0.22})`;
            ctx.lineWidth = 1.0;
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
            ctx.font = `500 ${Math.round(8.4 * cProj.scale)}px "IBM Plex Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle =
              isHighlighted || isSubtleTintedTile
                ? pillarColor.stroke
                : dark
                  ? `rgba(240, 240, 242, ${alpha * 0.88})`
                  : `rgba(29, 29, 31, ${alpha * 0.86})`;
            ctx.fillText(tile.glyph, cProj.sx, cProj.sy);
            ctx.restore();
          }
        }

        // 4 Multi-Colour USAFacts/Apple Crown Pieces (Cobalt, Forest, Violet, Magenta) Snapping In!
        for (const item of drawableItems) {
          const { tile } = item;
          if (!tile.floatingOffset) continue;

          const accentObj = PILLAR_ACCENTS[tile.crownAccentIdx ?? 0];
          const wave = reducedMotion ? 0 : Math.sin(time * 1.1 + tile.col * 1.3) * 0.038;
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
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = accentObj.stroke;
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.setLineDash([]);

          if (!reducedMotion) {
            const packetT = (time * 0.5 + tile.col * 0.27) % 1;
            const px = floatProj.sx + (socketProj.sx - floatProj.sx) * packetT;
            const py = floatProj.sy + (socketProj.sy - floatProj.sy) * packetT;
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = accentObj.stroke;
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
          ctx.fillStyle = dark ? accentObj.fillDark : accentObj.fillLight;
          ctx.strokeStyle = accentObj.stroke;
          ctx.lineWidth = 1.5;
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
          ctx.font = '600 9px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = accentObj.stroke;
          ctx.fillText(tile.glyph, floatProj.sx, floatProj.sy);

          ctx.font = '500 7.5px "IBM Plex Mono", monospace';
          ctx.fillStyle = dark ? '#a8aab0' : '#515154';
          ctx.fillText(`[${tile.lockPct ?? 90}%]`, floatProj.sx, floatProj.sy - 14);
          ctx.restore();
        }

        // Top schematic caption inside canvas frame
        ctx.save();
        ctx.font = '500 9.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = dark ? '#81848c' : '#6e6e73';
        ctx.textAlign = 'left';
        ctx.fillText('FIG. 1 // COMMONS SPHERE', 20, 23);
        ctx.fillStyle = '#0071e3';
        ctx.textAlign = 'right';
        ctx.fillText(`43/50 · ${verifiedCount} QUORUM`, size - 20, 23);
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
  }, [size, verifiedCount, isDark]);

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
        aria-label="Interactive 3D CAD schematic puzzle globe with categorical civic color accents showing open-source solutions locking into every economic sector"
        role="img"
        className="cursor-grab rounded-[20px] border border-[var(--line-soft)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] active:cursor-grabbing touch-none"
      />
      <div className="mt-2.5 flex w-full max-w-[360px] items-center justify-between rounded-full border border-[var(--line-soft)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-[10.5px] tracking-[0.03em] uppercase shadow-[var(--card-shadow)]">
        {hoveredGlyph ? (
          <div className="truncate text-[var(--ink-primary)]">
            <span className="font-semibold text-[var(--accent-blue)]">[{hoveredGlyph.glyph}]</span>{' '}
            {hoveredGlyph.desc}
          </div>
        ) : (
          <div className="truncate text-[var(--ink-muted)]">
            DRAG SPHERE · HOVER PLATES ·{' '}
            <span className="font-medium text-[var(--accent-blue)]">{localGpuHours.toFixed(1)} GPU HRS</span>
          </div>
        )}
      </div>
    </div>
  );
};
