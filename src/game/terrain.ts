import {TrackConfig, TrackId} from './types';

export interface CollectibleItem {
  id: number;
  kind: 'coin' | 'fuel' | 'nitro';
  x: number;
  y: number;
  value: number;
  collected: boolean;
}

export type ObstacleKind = 'rock' | 'log' | 'ice_block' | 'barrel' | 'crate' | 'crystal';
export type SurfaceZoneKind = 'mud' | 'ice' | 'loose_sand' | 'oil' | 'ash_sludge';

export interface TerrainObstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  radius: number;
  destructible: boolean;
  smashed: boolean;
}

export interface SurfaceZone {
  id: number;
  kind: SurfaceZoneKind;
  startX: number;
  endX: number;
  gripMult: number;
  dragMult: number;
}

export interface DifficultyMilestone {
  tier: number;
  minMeters: number;
  maxMeters: number | null;
  label: string;
  shortLabel: string;
  color: string;
}

export const DIFFICULTY_MILESTONES: DifficultyMilestone[] = [
  {tier: 1, minMeters: 0, maxMeters: 1000, label: 'Easy Intro', shortLabel: 'EASY', color: '#4ADE80'},
  {tier: 2, minMeters: 1000, maxMeters: 5000, label: 'Harder Hills', shortLabel: 'HARD', color: '#FACC15'},
  {tier: 3, minMeters: 5000, maxMeters: 10000, label: 'Very Hard', shortLabel: 'V.HARD', color: '#FB923C'},
  {tier: 4, minMeters: 10000, maxMeters: 20000, label: 'Extremely Hard', shortLabel: 'EXTREME', color: '#F87171'},
  {tier: 5, minMeters: 20000, maxMeters: 50000, label: 'Brutal Terrain', shortLabel: 'BRUTAL', color: '#E879F9'},
  {tier: 6, minMeters: 50000, maxMeters: 100000, label: 'Near-Impossible', shortLabel: 'INSANE', color: '#C084FC'},
  {tier: 7, minMeters: 100000, maxMeters: null, label: 'Apex Impossible', shortLabel: 'APEX', color: '#38BDF8'},
];

interface MapDifficultyProfile {
  obstacleKinds: [ObstacleKind, ObstacleKind];
  surfaceKind: SurfaceZoneKind;
  obstacleFreqScale: number;
  obstacleSizeScale: number;
  surfacePenaltyScale: number;
  macroScaleMult: number;
  slopeScaleMult: number;
}

const MAP_DIFFICULTY_PROFILES: Record<TrackId, MapDifficultyProfile> = {
  countryside: {
    obstacleKinds: ['rock', 'log'],
    surfaceKind: 'mud',
    obstacleFreqScale: 0.95,
    obstacleSizeScale: 0.95,
    surfacePenaltyScale: 0.92,
    macroScaleMult: 1.0,
    slopeScaleMult: 1.0,
  },
  desert: {
    obstacleKinds: ['rock', 'crate'],
    surfaceKind: 'loose_sand',
    obstacleFreqScale: 1.0,
    obstacleSizeScale: 1.0,
    surfacePenaltyScale: 1.05,
    macroScaleMult: 1.05,
    slopeScaleMult: 1.02,
  },
  arctic: {
    obstacleKinds: ['ice_block', 'rock'],
    surfaceKind: 'ice',
    obstacleFreqScale: 1.02,
    obstacleSizeScale: 1.0,
    surfacePenaltyScale: 1.15,
    macroScaleMult: 1.05,
    slopeScaleMult: 1.05,
  },
  moon: {
    obstacleKinds: ['crystal', 'crate'],
    surfaceKind: 'loose_sand',
    obstacleFreqScale: 1.05,
    obstacleSizeScale: 1.05,
    surfacePenaltyScale: 0.95,
    macroScaleMult: 1.12,
    slopeScaleMult: 1.04,
  },
  extreme_hills: {
    obstacleKinds: ['rock', 'log'],
    surfaceKind: 'mud',
    obstacleFreqScale: 1.12,
    obstacleSizeScale: 1.1,
    surfacePenaltyScale: 1.05,
    macroScaleMult: 1.18,
    slopeScaleMult: 1.12,
  },
  volcano_caldera: {
    obstacleKinds: ['rock', 'crystal'],
    surfaceKind: 'ash_sludge',
    obstacleFreqScale: 1.1,
    obstacleSizeScale: 1.06,
    surfacePenaltyScale: 1.08,
    macroScaleMult: 1.08,
    slopeScaleMult: 1.08,
  },
  neon_highway: {
    obstacleKinds: ['barrel', 'crate'],
    surfaceKind: 'oil',
    obstacleFreqScale: 1.0,
    obstacleSizeScale: 0.96,
    surfacePenaltyScale: 1.12,
    macroScaleMult: 1.02,
    slopeScaleMult: 0.96,
  },
  red_canyon: {
    obstacleKinds: ['rock', 'crate'],
    surfaceKind: 'loose_sand',
    obstacleFreqScale: 1.08,
    obstacleSizeScale: 1.06,
    surfacePenaltyScale: 1.04,
    macroScaleMult: 1.1,
    slopeScaleMult: 1.08,
  },
  jungle_ruins: {
    obstacleKinds: ['log', 'rock'],
    surfaceKind: 'mud',
    obstacleFreqScale: 1.15,
    obstacleSizeScale: 1.04,
    surfacePenaltyScale: 1.12,
    macroScaleMult: 1.05,
    slopeScaleMult: 1.08,
  },
  alpine_fjord: {
    obstacleKinds: ['rock', 'ice_block'],
    surfaceKind: 'ice',
    obstacleFreqScale: 1.08,
    obstacleSizeScale: 1.06,
    surfacePenaltyScale: 1.1,
    macroScaleMult: 1.14,
    slopeScaleMult: 1.1,
  },
  aurora_flats: {
    obstacleKinds: ['crystal', 'ice_block'],
    surfaceKind: 'ice',
    obstacleFreqScale: 1.06,
    obstacleSizeScale: 1.04,
    surfacePenaltyScale: 1.14,
    macroScaleMult: 1.06,
    slopeScaleMult: 1.05,
  },
};

const TRACK_SEED_OFFSETS: Record<TrackId, number> = {
  countryside: 11.3,
  desert: 47.9,
  arctic: 93.7,
  moon: 141.1,
  extreme_hills: 197.4,
  volcano_caldera: 243.8,
  neon_highway: 291.2,
  red_canyon: 339.6,
  jungle_ruins: 387.1,
  alpine_fjord: 435.5,
  aurora_flats: 483.9,
};

// Monotone PCHIP knots matching exact milestone distances:
// 0m -> 0, 1k -> 1, 5k -> 2, 10k -> 3, 20k -> 4, 50k -> 5, 100k -> 6, 100k+ -> 6..7
const KNOT_X = [0, 1000, 5000, 10000, 20000, 50000, 100000];
const KNOT_Y = [0, 1, 2, 3, 4, 5, 6];
const KNOT_SLOPES: number[] = (() => {
  const n = KNOT_X.length;
  const sec: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    sec.push((KNOT_Y[i + 1] - KNOT_Y[i]) / (KNOT_X[i + 1] - KNOT_X[i]));
  }
  const m = new Array<number>(n);
  m[0] = sec[0];
  for (let i = 1; i < n - 1; i++) {
    m[i] = (2 * sec[i - 1] * sec[i]) / (sec[i - 1] + sec[i]);
  }
  const tailSlope = 1 / 65000;
  m[n - 1] = (2 * sec[n - 2] * tailSlope) / (sec[n - 2] + tailSlope);
  return m;
})();

/**
 * C1-smooth, strictly monotonic difficulty score across all 7 milestones:
 * 0m -> 0.0
 * 1,000m -> 1.0 (End of Easy Intro)
 * 5,000m -> 2.0 (End of Harder Hills)
 * 10,000m -> 3.0 (End of Very Hard)
 * 20,000m -> 4.0 (End of Extremely Hard)
 * 50,000m -> 5.0 (End of Brutal)
 * 100,000m -> 6.0 (End of Near-Impossible)
 * 100,000m+ -> 6.0 .. 7.0 asymptotically (Extremely Intense)
 */
export function getDifficultyScore(distanceMeters: number): number {
  const d = Math.max(0, distanceMeters);
  if (d <= 0) return 0;

  const lastIdx = KNOT_X.length - 1;
  if (d >= KNOT_X[lastIdx]) {
    const excess = d - KNOT_X[lastIdx];
    const tailSlope = KNOT_SLOPES[lastIdx];
    const k = 1 / tailSlope;
    return KNOT_Y[lastIdx] + excess / (excess + k);
  }

  let idx = 0;
  while (idx < lastIdx - 1 && d > KNOT_X[idx + 1]) {
    idx++;
  }

  const h = KNOT_X[idx + 1] - KNOT_X[idx];
  const t = (d - KNOT_X[idx]) / h;
  const t2 = t * t;
  const t3 = t2 * t;

  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  return (
    h00 * KNOT_Y[idx] +
    h10 * h * KNOT_SLOPES[idx] +
    h01 * KNOT_Y[idx + 1] +
    h11 * h * KNOT_SLOPES[idx + 1]
  );
}

/**
 * Normalized progressive difficulty factor (0.0 at 0m -> 0.857 at 100,000m -> 1.0 asymptotically).
 */
export function getDifficultyProgress(distanceMeters: number): number {
  return getDifficultyScore(distanceMeters) / 7;
}

export function getDifficultyMilestone(distanceMeters: number): DifficultyMilestone {
  const d = Math.max(0, distanceMeters);
  for (let i = 0; i < DIFFICULTY_MILESTONES.length; i++) {
    const m = DIFFICULTY_MILESTONES[i];
    if (m.maxMeters === null || d < m.maxMeters) {
      return m;
    }
  }
  return DIFFICULTY_MILESTONES[DIFFICULTY_MILESTONES.length - 1];
}

export function getDifficultyLevel(distanceMeters: number): number {
  return Math.max(1, Math.min(99, 1 + Math.floor(getDifficultyScore(distanceMeters) * 10)));
}

function getTerrainScales(track: TrackConfig, dist: number) {
  const score = getDifficultyScore(dist);
  const profile = MAP_DIFFICULTY_PROFILES[track.id] ?? MAP_DIFFICULTY_PROFILES.countryside;

  // Macro hill elevation amplitude: gentle 0.56x at start -> ~4.85x at 100k+
  const macroScale =
    (0.56 + score * 0.37 + score * score * 0.056) * profile.macroScaleMult;

  // Mid-frequency slope & ridge amplitude: smooth 0.50x at start -> ~2.95x at 100k+
  const midScale =
    (0.5 + score * 0.3 + Math.pow(score, 1.32) * 0.052) * profile.slopeScaleMult;

  // High-frequency uneven moguls & undulations: smooth 0.22x at start -> ~2.35x at 100k+
  const bumpScale = 0.22 + score * 0.28 + Math.min(score, 6.8) * 0.072;

  // Phase modulation & asymmetric steepening grow gradually from 1,500m+ through 100k+
  const warpStrength = Math.max(0, score - 1.1) * 0.4;
  const asymStrength = Math.max(0, score - 1.35) * 0.22;

  return {score, macroScale, midScale, bumpScale, warpStrength, asymStrength};
}

/**
 * Continuous, gap-free elevation profile for every map.
 * Never produces holes, gaps, or missing ground — difficulty rises purely via steeper,
 * taller, and increasingly uneven uphill/downhill terrain + surface hazards.
 */
export function computeTrackElevation(track: TrackConfig, x: number): number {
  if (x <= 10) return 0;

  const dist = x - 10;
  const introBlend = Math.min(1, dist / 35);
  const {score, macroScale, midScale, bumpScale, warpStrength, asymStrength} = getTerrainScales(
    track,
    dist
  );
  const amp = track.hillAmplitude;
  const rough = track.hillRoughness;
  const s = TRACK_SEED_OFFSETS[track.id] ?? 11.3;

  // Unpredictable slow phase drift that strengthens smoothly at 10k-100k+
  const phaseWarp =
    warpStrength *
    (Math.sin(dist * 0.0085 + s * 2.1) * 0.65 + Math.sin(dist * 0.023 + s * 4.3) * 0.35);

  switch (track.terrainStyle) {
    case 'extreme_hills': {
      const megaPeak =
        (Math.sin(dist * 0.0082 - 1.1 + phaseWarp * 0.25) * 0.55 + 0.55) *
        (23.5 + score * 12.6 + score * score * 1.12);
      const longClimb =
        Math.sin(dist * 0.021 + s * 0.3 + phaseWarp * 0.35) * (8.2 + score * 3.5);
      const midRidge =
        Math.sin(dist * 0.056 + s * 1.2 + phaseWarp * 0.65) * (2.05 + score * 0.85);
      const asymFace =
        Math.sin(dist * 0.038 + s * 2.1 + phaseWarp * 0.5) * (0.95 * asymStrength);
      const trailUndul =
        Math.sin(dist * 0.15 * rough + s * 2.3) * (0.42 + bumpScale * 0.28);
      const microStone = Math.sin(dist * 0.38 + s * 3.1) * 0.18 * bumpScale;
      const climbRamp = Math.min(1, dist / 55);
      return (megaPeak + longClimb + midRidge + asymFace + trailUndul + microStone) * climbRamp;
    }

    case 'caldera': {
      const cone =
        Math.sin(dist * 0.016 + s + phaseWarp * 0.35) * 6.4 * macroScale;
      const stepWave = Math.sin(dist * 0.048 + s * 1.4 + phaseWarp * 0.65);
      const lavaShelf =
        Math.tanh(stepWave * (1.35 + Math.min(score, 6) * 0.05)) * 2.1 * amp * midScale;
      const jagged = Math.sin(dist * 0.22 * rough + s * 2.6) * (0.46 + bumpScale * 0.3);
      const lip =
        Math.pow(Math.max(0, Math.sin(dist * 0.076 + s * 1.9 + phaseWarp * 0.45)), 2.4) *
        (0.9 + score * 0.68);
      const asymCrag = Math.sin(dist * 0.11 + s * 3.1) * asymStrength * 1.1;
      return (cone + lavaShelf + jagged + lip + asymCrag) * introBlend;
    }

    case 'highway': {
      const arch =
        Math.sin(dist * 0.021 + s + phaseWarp * 0.35) * 5.2 * amp * macroScale;
      const span =
        Math.sin(dist * 0.064 + s * 1.3 + phaseWarp * 0.55) * 1.95 * amp * midScale;
      const rampKick =
        Math.pow(Math.max(0, Math.sin(dist * 0.05 + s * 0.7)), 4) *
        (1.05 + score * 0.82);
      const deckJoint = Math.sin(dist * 0.17 + s * 2.1) * (0.16 + bumpScale * 0.15);
      const asymBank = Math.sin(dist * 0.125 + s * 2.9) * asymStrength * 0.9;
      return (arch + span + rampKick + deckJoint + asymBank) * introBlend;
    }

    case 'canyon': {
      const mesaBase = Math.sin(dist * 0.016 + s * 0.8 + phaseWarp * 0.32);
      const mesaPlateau =
        Math.tanh(mesaBase * (1.45 + Math.min(score, 6) * 0.06)) *
        (5.8 + score * 3.2 + score * score * 0.36);
      const canyonStep =
        Math.sin(dist * 0.072 + s * 1.6 + phaseWarp * 0.6) * 1.7 * amp * midScale;
      const sandstone = Math.sin(dist * 0.24 * rough + s * 2.7) * 0.34 * bumpScale;
      const asymLedge = Math.sin(dist * 0.145 + s * 3.3) * asymStrength * 1.0;
      return (mesaPlateau + canyonStep + sandstone + asymLedge) * introBlend;
    }

    case 'jungle': {
      const valley =
        Math.sin(dist * 0.018 + s * 0.6 + phaseWarp * 0.45) * 4.8 * macroScale;
      const climb =
        Math.sin(dist * 0.076 + s * 1.5 + phaseWarp * 0.8) * 1.95 * amp * midScale;
      const terrace =
        Math.sin(dist * 0.2 * rough + s * 2.4) * 0.58 * amp * bumpScale;
      const roots = Math.sin(dist * 0.5 * rough + s * 3.8) * 0.3 * bumpScale;
      const asymRoot = Math.sin(dist * 0.15 + s * 4.1) * asymStrength * 1.1;
      return (valley + climb + terrace + roots + asymRoot) * introBlend;
    }

    case 'fjord': {
      const massif =
        Math.sin(dist * 0.013 + s * 0.4 + phaseWarp * 0.35) *
        (8.6 + score * 4.8 + score * score * 0.52);
      const cliffRise =
        Math.sin(dist * 0.045 + s * 1.3 + phaseWarp * 0.7) * 2.6 * amp * midScale;
      const glacierBench =
        Math.sin(dist * 0.13 * rough + s * 2.2) * 0.9 * amp * bumpScale;
      const granite = Math.sin(dist * 0.38 + s * 3.5) * 0.24 * bumpScale;
      const asymWall = Math.sin(dist * 0.09 + s * 2.8) * asymStrength * 1.35;
      return (massif + cliffRise + glacierBench + granite + asymWall) * Math.min(1, dist / 40);
    }

    case 'aurora': {
      const tundra =
        Math.sin(dist * 0.016 + s * 0.9 + phaseWarp * 0.4) * 5.4 * amp * macroScale;
      const mogul =
        Math.sin(dist * 0.092 + s * 1.8 + phaseWarp * 0.8) * 1.82 * amp * midScale;
      const crest =
        Math.pow(Math.max(0, Math.sin(dist * 0.064 + s * 2.2)), 2.5) *
        (0.9 + score * 0.76);
      const sparkle = Math.sin(dist * 0.32 * rough + s * 3.1) * 0.32 * bumpScale;
      const asymDrift = Math.sin(dist * 0.18 + s * 3.4) * asymStrength * 0.95;
      return (tundra + mogul + crest + sparkle + asymDrift) * introBlend;
    }

    default: {
      // Countryside (rolling), Desert (dunes), Arctic (glacier), Moon (crater)
      const macro =
        Math.sin(dist * 0.012 + s * 0.5 + phaseWarp * 0.38) * 3.8 * amp * macroScale;
      const h1 =
        Math.sin(dist * 0.041 + s + phaseWarp * 0.6) * 2.35 * amp * midScale;
      const h2 =
        Math.sin(dist * 0.102 + s * 1.7 + phaseWarp * 0.9) * 1.32 * amp * midScale;
      const h3 =
        Math.sin(dist * 0.225 * rough + s * 2.9) * 0.54 * amp * bumpScale;
      const h4 =
        Math.sin(dist * 0.48 * rough + s * 4.3) * 0.26 * bumpScale;
      const jumpWindow = Math.max(0, Math.sin(dist * 0.068 + s * 2.1 + phaseWarp * 0.4));
      const kicker = Math.pow(jumpWindow, 3) * (0.38 + score * 0.66);
      const asymSlope = Math.sin(dist * 0.082 + s * 3.7) * asymStrength * amp * 1.0;
      return (macro + h1 + h2 + h3 + h4 + kicker + asymSlope) * introBlend;
    }
  }
}

export function sampleTrackPreviewPoints(
  track: TrackConfig,
  samples = 40,
  spanMeters = 520
): number[] {
  const raw: number[] = [];
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < samples; i++) {
    const x = 15 + (i / Math.max(1, samples - 1)) * spanMeters;
    const h = computeTrackElevation(track, x);
    raw.push(h);
    if (h < min) min = h;
    if (h > max) max = h;
  }
  const range = Math.max(4, max - min);
  return raw.map((h) => (h - min) / range);
}

export class TerrainWorld {
  private track: TrackConfig;
  private profile: MapDifficultyProfile;
  private seedOffset: number;
  private generatedUpToChunk = -1;
  private items: CollectibleItem[] = [];
  private obstacles: TerrainObstacle[] = [];
  private surfaceZones: SurfaceZone[] = [];
  private nextItemId = 1;
  private nextObstacleId = 1;
  private nextZoneId = 1;
  private nextFuelX = 125;
  private nextNitroX = 68;
  public secretVaultOpen = false;

  constructor(track: TrackConfig) {
    this.track = track;
    this.profile = MAP_DIFFICULTY_PROFILES[track.id] ?? MAP_DIFFICULTY_PROFILES.countryside;
    this.seedOffset = TRACK_SEED_OFFSETS[track.id] ?? 11.3;
    this.nextFuelX = track.fuelIntervalMeters * 0.82;
    this.nextNitroX = 68;
    this.ensureGeneratedUntil(260);
  }

  private pseudoRandom(n: number): number {
    const v = Math.sin(n * 12.9898 + this.seedOffset * 78.233) * 43758.5453;
    return v - Math.floor(v);
  }

  public getObstaclesInRange(minX: number, maxX: number): TerrainObstacle[] {
    const res: TerrainObstacle[] = [];
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      if (!o.smashed && o.x + o.radius >= minX && o.x - o.radius <= maxX) {
        res.push(o);
      }
    }
    return res;
  }

  public getSurfaceZoneAt(x: number): SurfaceZone | null {
    for (let i = 0; i < this.surfaceZones.length; i++) {
      const z = this.surfaceZones[i];
      if (x >= z.startX && x <= z.endX) {
        return z;
      }
    }
    return null;
  }

  public getSurfaceZonesInRange(minX: number, maxX: number): SurfaceZone[] {
    const res: SurfaceZone[] = [];
    for (let i = 0; i < this.surfaceZones.length; i++) {
      const z = this.surfaceZones[i];
      if (z.endX >= minX && z.startX <= maxX) {
        res.push(z);
      }
    }
    return res;
  }

  /**
   * Returns continuous terrain elevation (positive = higher up in world meters).
   * Driving surface is unbroken everywhere on every map (no gaps or holes).
   */
  public getHeight(x: number): number {
    if (this.secretVaultOpen && x <= -8) {
      if (x < -30) {
        return 4.5 + (-30 - x) * 0.9;
      }
      return -0.25 * Math.sin(Math.min(1, Math.max(0, (-8 - x) / 10)) * Math.PI * 0.5);
    }
    if (x < -12) {
      return 3.5 + (-12 - x) * 0.7;
    }
    if (x <= 10) {
      return 0;
    }

    return computeTrackElevation(this.track, x);
  }

  public getSlope(x: number): number {
    const eps = 0.08;
    return (this.getHeight(x + eps) - this.getHeight(x - eps)) / (2 * eps);
  }

  public getNormal(x: number): {nx: number; ny: number} {
    const slope = this.getSlope(x);
    const invLen = 1 / Math.hypot(slope, 1);
    return {
      nx: -slope * invLen,
      ny: invLen, // Y-up world coordinates
    };
  }

  public ensureGeneratedUntil(maxX: number): void {
    const chunkSize = 80;
    const targetChunk = Math.ceil(maxX / chunkSize);
    while (this.generatedUpToChunk < targetChunk) {
      this.generatedUpToChunk++;
      this.generateChunk(this.generatedUpToChunk, chunkSize);
    }
  }

  private generateChunk(chunkIdx: number, chunkSize: number): void {
    const startX = Math.max(18, chunkIdx * chunkSize);
    const endX = (chunkIdx + 1) * chunkSize;
    if (endX <= 18) return;

    const midChunkX = (startX + endX) * 0.5;
    const chunkScore = getDifficultyScore(midChunkX);
    const prof = this.profile;

    // 1. Progressive Surface Hazard Zones (Slick ice/mud/oil/sand patches from 800m+)
    if (startX >= 800) {
      const rZone = this.pseudoRandom(chunkIdx * 13.7 + 9.4);
      const zoneProb = Math.min(0.85, 0.2 + chunkScore * 0.11);
      if (rZone < zoneProb) {
        const zStart = startX + 10 + this.pseudoRandom(chunkIdx * 5.9) * 32;
        const zLen = Math.min(24, 7.5 + chunkScore * 2.5);
        const zEnd = zStart + zLen;
        const zScore = getDifficultyScore(zStart);
        const rawGrip = Math.max(0.42, 0.9 - zScore * 0.078 * prof.surfacePenaltyScale);
        const dragMult =
          prof.surfaceKind === 'mud' ||
          prof.surfaceKind === 'loose_sand' ||
          prof.surfaceKind === 'ash_sludge'
            ? 1 + Math.min(0.36, zScore * 0.055)
            : 1.0;

        this.surfaceZones.push({
          id: this.nextZoneId++,
          kind: prof.surfaceKind,
          startX: zStart,
          endX: zEnd,
          gripMult: rawGrip,
          dragMult,
        });
      }
    }

    // 2. Progressive Physical Obstacles on continuous ground
    if (startX >= 110) {
      const rObs = this.pseudoRandom(chunkIdx * 19.3 + 2.7);
      const expectedCount =
        (chunkScore < 1 ? 0.25 + chunkScore * 0.65 : 0.9 + (chunkScore - 1) * 0.85) *
        prof.obstacleFreqScale;
      const wholeCount = Math.floor(expectedCount);
      const obsCount = wholeCount + (rObs < expectedCount - wholeCount ? 1 : 0);

      for (let i = 0; i < obsCount; i++) {
        const frac =
          (i + 0.35 + this.pseudoRandom(chunkIdx * 29.1 + i * 7.3) * 0.45) / Math.max(1, obsCount);
        const ox = startX + 6 + frac * (chunkSize - 14);
        if (ox < 110 || ox >= endX - 4) continue;

        let tooClose = false;
        for (let k = Math.max(0, this.obstacles.length - 8); k < this.obstacles.length; k++) {
          if (Math.abs(this.obstacles[k].x - ox) < 5.5) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        const obsScore = getDifficultyScore(ox);
        const kindSeed = this.pseudoRandom(ox * 0.43);
        const kind = kindSeed < 0.56 ? prof.obstacleKinds[0] : prof.obstacleKinds[1];
        const destructible =
          kind === 'crate' || kind === 'barrel' || kind === 'ice_block' || kind === 'log';

        const baseR = 0.24 + obsScore * 0.085 + this.pseudoRandom(ox * 0.71) * 0.11;
        const radius = Math.min(0.88, baseR * prof.obstacleSizeScale);
        const oy = this.getHeight(ox);

        this.obstacles.push({
          id: this.nextObstacleId++,
          kind,
          x: ox,
          y: oy,
          radius,
          destructible,
          smashed: false,
        });
      }
    }

    // 3. Spawn coin clusters along continuous terrain
    let cursor = startX + 4;
    while (cursor < endX - 4) {
      const r = this.pseudoRandom(cursor * 0.37);
      const count = 4 + Math.floor(r * 4);
      const score = getDifficultyScore(cursor);
      const arcBoost = (r > 0.52 ? 1.25 : 0.72) + (score / 7) * 0.65;
      const baseValue = cursor > 5000 ? 250 : cursor > 700 ? 100 : cursor > 280 ? 25 : 5;

      for (let i = 0; i < count; i++) {
        const cx = cursor + i * 2.15;
        if (cx >= endX) break;
        const groundY = this.getHeight(cx);
        const arcOffset = Math.sin((i / Math.max(1, count - 1)) * Math.PI) * arcBoost;
        const val = i === Math.floor(count / 2) && r > 0.78 ? baseValue * 5 : baseValue;
        this.items.push({
          id: this.nextItemId++,
          kind: 'coin',
          x: cx,
          y: groundY + 0.85 + arcOffset,
          value: val,
          collected: false,
        });
      }
      cursor += 24 + r * 18;
    }

    // 4. Spawn Fuel Jerrycans (interval gradually stretches with distance)
    while (this.nextFuelX < endX) {
      const fx = this.nextFuelX;
      const fy = this.getHeight(fx) + 0.74;
      this.items.push({
        id: this.nextItemId++,
        kind: 'fuel',
        x: fx,
        y: fy,
        value: 100,
        collected: false,
      });
      const diff = getDifficultyProgress(fx);
      const distBonus = diff * 92;
      this.nextFuelX += this.track.fuelIntervalMeters + distBonus;
    }

    // 5. Spawn Nitro Canisters periodically along the course
    while (this.nextNitroX < endX) {
      const nx = this.nextNitroX;
      const ny = this.getHeight(nx) + 0.9;
      this.items.push({
        id: this.nextItemId++,
        kind: 'nitro',
        x: nx,
        y: ny,
        value: 1,
        collected: false,
      });
      this.nextNitroX += 95 + this.pseudoRandom(nx * 0.19) * 35;
    }
  }

  public getItemsInRange(minX: number, maxX: number): CollectibleItem[] {
    const res: CollectibleItem[] = [];
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (!item.collected && item.x >= minX && item.x <= maxX) {
        res.push(item);
      }
    }
    return res;
  }

  public pruneBehind(minX: number): void {
    if (this.items.length > 360) {
      this.items = this.items.filter((item) => item.x >= minX);
    }
    if (this.obstacles.length > 140) {
      this.obstacles = this.obstacles.filter((o) => o.x + o.radius >= minX);
    }
    if (this.surfaceZones.length > 60) {
      this.surfaceZones = this.surfaceZones.filter((z) => z.endX >= minX);
    }
  }
}
