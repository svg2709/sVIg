export type TabId = 'home' | 'settings' | 'mods' | 'achievements' | 'tools';

export type SettingTab =
  | 'Graphics'
  | 'DisplayHdr'
  | 'Controls'
  | 'OverlayHud'
  | 'Experimental'
  | 'PreLaunch';

export type SettingTier = 'Standard' | 'Experimental' | 'RawBlock';
export type ApplyWhen = 'Live' | 'FrameReset' | 'Restart';
export type PresetScope = 'Quality' | 'UserPersonal';
export type Surface = 'Both' | 'LauncherOnly';

export type SettingKind =
  | { type: 'bool' }
  | { type: 'enum'; choices: string[] }
  | { type: 'intRange'; min: number; max: number; step: number; unit: string }
  | { type: 'floatStep'; values: number[] }
  | { type: 'text' };

export interface SettingDef {
  id: string;
  section: string;
  key: string;
  label: string;
  description?: string;
  tab: SettingTab;
  tier: SettingTier;
  when: ApplyWhen;
  surface: Surface;
  presetScope: PresetScope;
  kind: SettingKind;
  defaultValue: string;
  backend: string;
}

export interface RawBlockDef {
  key: string;
  label: string;
  offset: string;
  kind: 'bool' | 'u32' | 'i32' | 'f32';
  choices: string[];
  defaultValue?: string;
}

export type ConfigDoc = Record<string, Record<string, string>>;

export type PresetId =
  | 'legion_y540_6gb'
  | 'legion_y540_1440p_hdr'
  | 'legion_y540_max_smooth'
  | 'ps5_pro'
  | 'series_x'
  | 'series_s'
  | 'low_spec_8gb'
  | 'high_end_pc';

export interface BuiltinPreset {
  id: PresetId;
  label: string;
  tagline: string;
  targetHardware: string;
  console: 'series-x' | 'series-s';
  settings: ConfigDoc;
}

export type HardwarePresetId =
  | 'legion_y540_1660ti'
  | 'rtx5090_32gb'
  | 'rtx4080_16gb'
  | 'rtx3080_12gb'
  | 'rtx3060_8gb'
  | 'rx9070xt_16gb'
  | 'rx6700xt_12gb'
  | 'arc_b580_12gb';

export interface HardwareProfile {
  id: HardwarePresetId;
  name: string;
  vendor: 'nvidia' | 'amd' | 'intel';
  gpuArch: string;
  vramMiB: number;
  ramGiB: number;
  cpuArch: 'zen5' | 'x86-64-v3';
  maxMfgMultiplier: number;
  rtx50: boolean;
  rtx40: boolean;
  supportsDlss: boolean;
  supportsRr: boolean;
  supportsStreamline: boolean;
  supportsXefg: boolean;
  refreshHz: number;
  hdrCapable: boolean;
  developerMode: boolean;
  nvShaderHeapMiB: number;
  externalCap: boolean;
  mouseInput: boolean;
  baseFpsEstimate: number;
}

export interface ConflictFinding {
  id: string;
  kind: 'H' | 'R' | 'S';
  severity: 'error' | 'warning' | 'info';
  title: string;
  reason: string;
  fixLabel?: string;
  fix?: Array<{ section: string; key: string; value: string }>;
  copyCmd?: string;
  copyLabel?: string;
}

export interface EnvVarEntry {
  name: string;
  category:
    | 'Input & DualSense'
    | 'Display, HDR & Upscaling'
    | 'Mods & Performance'
    | 'Diagnostics & Debug'
    | 'v0.6.0 Runtime Defaults';
  values: string;
  defaultValue: string;
  description: string;
}

export interface ExitCodeEntry {
  decimal: string;
  hex: string;
  symbol: string;
  summary: string;
  causes: string[];
  fixes: string[];
}

export interface CrashOffsetEntry {
  offset: string;
  title: string;
  phase: string;
  registers?: string;
  cause: string;
  fix: string;
}

export type ScenarioId = 'idle' | 'city' | 'traffic' | 'prewarm';

export type QuickModeId = '1080p_fidelity' | '1440p_hdr' | '1080p_max_smooth';

export type AchievementTier = 'Bronze' | 'Silver' | 'Gold' | 'Mythic';

export interface AchievementEntry {
  id: number;
  title: string;
  description: string;
  gamerscore: number;
  tier: AchievementTier;
  maxValue: number;
  hidden: boolean;
}

export interface AchievementProgress {
  progress: number;
  unlockedAt?: string;
}

export interface ViseModEntry {
  id: string;
  name: string;
  kind: 'luau' | 'asi' | 'dll-proxy' | 'texture';
  version: string;
  author: string;
  enabled: boolean;
  notes: string;
  riskTag?: 'rtx-only' | 'proxy-dll' | 'mnk-conflict';
}
