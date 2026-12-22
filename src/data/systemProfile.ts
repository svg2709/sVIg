import { ConfigDoc, QuickModeId, ScenarioId } from './types';

export const SVIG_VERSION = '0.8.2-svig.dev';
export const FASTFETCH_IMAGE_PATH = '/assets/aistudio/_88843852-C735-42E7-8EE0-7BC2E7B7695C__2eecd532.png';

export const SYSTEM_SPEC = {
  host: '81SX (Legion Y540-15IRH)',
  user: 'Administrator@KernelOS-PC',
  os: 'KernelOS 11 23H2',
  osDetail: 'Windows 11 IoT Enterprise (23H2) x86_64',
  kernel: 'WIN32_NT 10.0.22631.7219',
  cpu: 'Intel Core i5-9300H (4C/8T) @ 4.10 GHz',
  undervolt: '-144 mV',
  gpu: 'NVIDIA GeForce GTX 1660 Ti Mobile @ 2.10 GHz',
  gpuArch: 'Turing TU116 (no Tensor / no RT Cores)',
  vramTotalGiB: 5.83,
  vramTotalMiB: 5970,
  vramCapMiB: 5376,
  ramTotalGiB: 15.88,
  ramSnapshotUsedGiB: 7.36,
  swapTotalGiB: 9.0,
  swapSnapshotUsedMiB: 330.33,
  display: 'R27qe Gen2 · 2560×1440 27" · 200 Hz [HDR]',
  battery: 'L17L3PG1 · 100% [AC Connected]',
  locale: 'en_IN.CP437',
  disks: [
    { drive: 'C:\\', usedGiB: 90.97, totalGiB: 218.87, freeGiB: 127.9, role: 'OS / System' },
    { drive: 'D:\\', usedGiB: 488.4, totalGiB: 733.75, freeGiB: 245.35, role: 'Primary Game Install' },
    { drive: 'E:\\', usedGiB: 38.93, totalGiB: 335.57, freeGiB: 296.64, role: 'Shader Cache / Backups' },
  ],
} as const;

export const DEFAULT_GAME_PATH = 'D:\\Games\\GTA VI\\Game.exe';
export const DEFAULT_CACHE_PATH = 'E:\\sVIg-Cache';

export const FSR_SCALES: Array<{ id: string; label: string; ratio: string; fpsMult: number; vramDeltaMiB: number }> = [
  { id: 'native', label: 'Native', ratio: '100%', fpsMult: 0.72, vramDeltaMiB: 360 },
  { id: 'ultra-quality', label: 'Ultra Quality', ratio: '77%', fpsMult: 0.88, vramDeltaMiB: 180 },
  { id: 'quality', label: 'Quality', ratio: '67%', fpsMult: 1.0, vramDeltaMiB: 0 },
  { id: 'balanced', label: 'Balanced', ratio: '59%', fpsMult: 1.14, vramDeltaMiB: -190 },
  { id: 'perf', label: 'Performance', ratio: '50%', fpsMult: 1.29, vramDeltaMiB: -370 },
  { id: 'ultra-perf', label: 'Ultra Perf', ratio: '33%', fpsMult: 1.48, vramDeltaMiB: -560 },
];

export const QUICK_MODES: Array<{
  id: QuickModeId;
  presetId: 'legion_y540_6gb' | 'legion_y540_1440p_hdr' | 'legion_y540_max_smooth';
  label: string;
  sublabel: string;
  resolution: string;
  upscalerMode: string;
  streamBudget: string;
  sharpening: string;
}> = [
  {
    id: '1080p_fidelity',
    presetId: 'legion_y540_6gb',
    label: '1080p Fidelity',
    sublabel: 'Default · FSR Quality · High lighting & water',
    resolution: '1920x1080',
    upscalerMode: 'quality',
    streamBudget: '3200',
    sharpening: '0.5',
  },
  {
    id: '1440p_hdr',
    presetId: 'legion_y540_1440p_hdr',
    label: '1440p Crisp HDR',
    sublabel: 'Native panel · FSR Balanced · CAS 0.7',
    resolution: '2560x1440',
    upscalerMode: 'balanced',
    streamBudget: '2900',
    sharpening: '0.7',
  },
  {
    id: '1080p_max_smooth',
    presetId: 'legion_y540_max_smooth',
    label: '1080p Max Smooth',
    sublabel: 'FSR Perf · 2800 MB stream · Lowest stutter',
    resolution: '1920x1080',
    upscalerMode: 'perf',
    streamBudget: '2800',
    sharpening: '0.6',
  },
];

export const SCENARIOS: Array<{
  id: ScenarioId;
  label: string;
  description: string;
  vramBaseMiB: number;
  ramBaseGiB: number;
  cpuPct: number;
  baseFps: number;
}> = [
  {
    id: 'idle',
    label: 'Idle / Menu',
    description: 'Title screen, settings overlay, HDR10 active.',
    vramBaseMiB: 2180,
    ramBaseGiB: 8.6,
    cpuPct: 22,
    baseFps: 92,
  },
  {
    id: 'city',
    label: 'City Driving',
    description: 'Vice City streets, reflections High, rain fix active.',
    vramBaseMiB: 4380,
    ramBaseGiB: 12.1,
    cpuPct: 74,
    baseFps: 44,
  },
  {
    id: 'traffic',
    label: 'Heavy Traffic',
    description: 'Peak NPC density, streaming active, 4C/8T bound.',
    vramBaseMiB: 4790,
    ramBaseGiB: 13.7,
    cpuPct: 91,
    baseFps: 36,
  },
  {
    id: 'prewarm',
    label: 'Shader Prewarm',
    description: 'Full DXIL compile burst across all 8 threads.',
    vramBaseMiB: 3120,
    ramBaseGiB: 14.3,
    cpuPct: 99,
    baseFps: 0,
  },
];

export interface TelemetryEstimate {
  vramUsedMiB: number;
  vramCapMiB: number;
  vramPctOfTotal: number;
  vramPctOfCap: number;
  ramUsedGiB: number;
  ramTotalGiB: number;
  ramPct: number;
  cpuPct: number;
  baseFps: number;
  outputFps: number;
  fgMultiplier: number;
  isPrewarming: boolean;
  undervoltRisk: 'normal' | 'elevated' | 'high';
  vramStatus: 'safe' | 'tight' | 'over';
  ramStatus: 'safe' | 'tight' | 'over';
}

export function simulateTelemetry(config: ConfigDoc, scenarioId: ScenarioId): TelemetryEstimate {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[1];
  const g = config.graphics ?? {};
  const d = config.display ?? {};
  const raw = config.raw_block ?? {};

  const is1440p = d.resolution === '2560x1440';
  const is4k = d.resolution === '3840x2160';
  const scaleMeta = FSR_SCALES.find((s) => s.id === (g.upscaler_mode ?? 'quality')) ?? FSR_SCALES[2];
  const streamBudget = Number(g.stream_budget || '3200');
  const pctNum = Number(g.vram_limit);
  const cardBudget = Number(g.card_budget || '0');
  const rawCap =
    Number.isFinite(cardBudget) && cardBudget > 0
      ? cardBudget
      : Number.isFinite(pctNum) && pctNum >= 50 && pctNum <= 95
      ? Math.round((SYSTEM_SPEC.vramTotalMiB * pctNum) / 100)
      : SYSTEM_SPEC.vramCapMiB;
  const vramCapMiB = Math.max(2048, Math.min(SYSTEM_SPEC.vramTotalMiB, rawCap));

  const fgActive = g.fg_multiplier && g.fg_multiplier !== 'off';
  const fgMultiplier = fgActive ? Math.max(1, Number(String(g.fg_multiplier).replace('x', '')) || 1) : 1;

  let vramUsedMiB = scenario.vramBaseMiB + scaleMeta.vramDeltaMiB;
  if (is1440p) vramUsedMiB += 460;
  if (is4k) vramUsedMiB += 1280;
  if (g.low_memory !== 'on') vramUsedMiB += 580;
  if (g.ui_half !== 'off' && g.ui_half !== 'default') vramUsedMiB -= 140;
  if (fgActive) vramUsedMiB += fgMultiplier >= 3 ? 540 : 280;
  if (g.ray_reconstruction === 'on') vramUsedMiB += 950;
  if (g.rt_gi_ultra === 'on') vramUsedMiB += 720;
  if (raw.vehicle_hd_count === '8') vramUsedMiB += 420;
  if (raw.vrs_enabled === 'off') vramUsedMiB += 120;
  if (streamBudget > 3200) vramUsedMiB += Math.round((streamBudget - 3200) * 0.45);
  if (streamBudget < 3200 && streamBudget > 0) vramUsedMiB -= Math.round((3200 - streamBudget) * 0.3);

  vramUsedMiB = Math.max(900, Math.min(6400, Math.round(vramUsedMiB)));

  let ramUsedGiB = scenario.ramBaseGiB;
  if (g.low_memory !== 'on') ramUsedGiB += 1.8;
  if (g.prewarm_tier === 'full' && scenarioId === 'prewarm') ramUsedGiB += 0.6;
  if (g.prewarm_tier === 'essential' && scenarioId === 'prewarm') ramUsedGiB -= 1.2;
  ramUsedGiB = Number(Math.max(4.5, Math.min(16.0, ramUsedGiB)).toFixed(2));

  let cpuPct = scenario.cpuPct;
  if (raw.max_tex_upgrades_per_frame && Number(raw.max_tex_upgrades_per_frame) >= 20) cpuPct += 6;
  if (g.prewarm_tier === 'full' && scenarioId === 'prewarm') cpuPct = 100;
  cpuPct = Math.max(5, Math.min(100, cpuPct));

  let baseFps = scenario.baseFps;
  if (baseFps > 0) {
    baseFps *= scaleMeta.fpsMult;
    if (is1440p) baseFps *= 0.78;
    if (is4k) baseFps *= 0.48;
    if (raw.vrs_enabled === 'on') baseFps *= 1.07;
    if (g.volumetrics_quality === 'low') baseFps *= 1.08;
    if (g.volumetrics_quality === 'ultra') baseFps *= 0.82;
    if (g.reflection_quality === 'medium') baseFps *= 1.06;
    if (g.directional_shadow_quality === 'medium') baseFps *= 1.07;
    if (g.ray_reconstruction === 'on') baseFps *= 0.65;
    if (vramUsedMiB > vramCapMiB) baseFps *= 0.68;
    baseFps = Math.max(8, Math.round(baseFps));
  }

  const outputFps = baseFps === 0 ? 0 : Math.min(200, Math.round(baseFps * (fgActive ? fgMultiplier * 0.94 : 1)));

  const undervoltRisk =
    scenarioId === 'prewarm' && g.prewarm_tier !== 'essential'
      ? 'high'
      : cpuPct >= 88
      ? 'elevated'
      : 'normal';

  const vramStatus =
    vramUsedMiB > vramCapMiB
      ? 'over'
      : vramUsedMiB > vramCapMiB * 0.9
      ? 'tight'
      : 'safe';

  const ramStatus =
    ramUsedGiB >= 15.0 ? 'over' : ramUsedGiB >= 13.6 ? 'tight' : 'safe';

  return {
    vramUsedMiB,
    vramCapMiB,
    vramPctOfTotal: Math.min(100, Math.round((vramUsedMiB / SYSTEM_SPEC.vramTotalMiB) * 100)),
    vramPctOfCap: Math.min(100, Math.round((vramUsedMiB / vramCapMiB) * 100)),
    ramUsedGiB,
    ramTotalGiB: SYSTEM_SPEC.ramTotalGiB,
    ramPct: Math.min(100, Math.round((ramUsedGiB / SYSTEM_SPEC.ramTotalGiB) * 100)),
    cpuPct,
    baseFps,
    outputFps,
    fgMultiplier,
    isPrewarming: scenarioId === 'prewarm',
    undervoltRisk,
    vramStatus,
    ramStatus,
  };
}

export function buildKernelOsChecklistScript(): string {
  return [
    '@echo off',
    'title sVIg — KernelOS 11 23H2 Pre-Flight Script (Run as Admin)',
    'echo Checking VC++ Runtime, NVIDIA Shader Cache, and Pagefile tips...',
    '',
    'echo [1/3] Raising NVIDIA driver shader cache heap to 2048 MiB...',
    'bin\\larp.exe nv-profile --mb 2048',
    '',
    'echo [2/3] Inspecting configured paths & cache directories...',
    'if not exist "E:\\sVIg-Cache" mkdir "E:\\sVIg-Cache"',
    'bin\\larp.exe config',
    '',
    'echo [3/3] Opening Virtual Memory (recommended: System Managed or 32768 MB on D: or E: SSD)...',
    'echo   Note: Current Fastfetch swap is 9.00 GiB — raise to avoid 0xC0000409 commit aborts.',
    'SystemPropertiesPerformance.exe',
    '',
    'echo Also confirm VC++ Redistributable x64 (2015-2022), HAGS=On, and Windows Sonic spatial audio.',
    'pause',
  ].join('\r\n');
}

export function buildLaunchCmdScript(config: ConfigDoc): string {
  const g = config.graphics ?? {};
  const d = config.display ?? {};
  const consoleProfile = config.meta?.console ?? 'series-s';
  const streamBudget = g.stream_budget ?? '3200';
  const lines = [
    '@echo off',
    'title sVIg Launcher — Legion Y540-15IRH (GTX 1660 Ti 6 GB · KernelOS 11 23H2)',
    ':: Reminder: Monitor your -144 mV i5-9300H undervolt during first-run full shader prewarming.',
    `set "LARP_CACHE_DIR=${DEFAULT_CACHE_PATH}"`,
    `set "LARP_CONFIG=lmb.toml"`,
    `set "LARP_UPSCALER=${g.upscaler ?? 'fsr'}"`,
    `set "LARP_UPSCALER_SCALE=${(g.upscaler_mode ?? 'quality').replace('-', ' ')}"`,
    `set "LARP_FG_BACKEND=${g.fg_backend ?? 'fsr'}"`,
    `set "LARP_FRAME_GENERATION=${g.fg_multiplier ?? '2x'}"`,
    `set "LARP_REFLEX=${g.latency_mode === 'reflex_boost' ? 'boost' : g.latency_mode ?? 'boost'}"`,
    `set "LARP_HDR=${d.hdr === 'on' ? '1' : '0'}"`,
    `set "LARP_RESOLUTION=${d.resolution ?? '1920x1080'}"`,
    `set "LARP_PREWARM_TIER=${g.prewarm_tier ?? 'full'}"`,
    `set "LARP_LOW_MEMORY=${g.low_memory === 'on' ? '1' : '0'}"`,
    `set "LARP_PROMPTS=keys"`,
    '',
    `bin\\larp.exe run "${DEFAULT_GAME_PATH}" --execute --console ${consoleProfile} --stream-budget ${streamBudget}`,
    'pause',
  ];
  return lines.join('\r\n');
}
