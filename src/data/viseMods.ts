import { ViseModEntry } from './types';

export const VISE_CONTRACT = {
  releaseApi: 'https://api.github.com/repos/letilav0/VISE/releases/latest',
  releasesHtml: 'https://github.com/letilav0/VISE/releases/latest',
  checksumFile: 'SHA256SUMS.txt',
  maxZipMiB: 100,
  maxExtractedMiB: 256,
  maxEntries: 500,
  preservedUserFiles: [
    'vise.ini',
    'plugins/vise-menu-settings.json',
    'plugins/vise-mnk.ini',
    'plugins/locales/',
  ],
} as const;

export const INITIAL_VISE_MODS: ViseModEntry[] = [
  {
    id: 'vise-core',
    name: 'VISE Runner Core',
    kind: 'dll-proxy',
    version: '0.8.0',
    author: 'letilav0',
    enabled: true,
    notes: 'Core Luau script runtime & in-game menu. Foreign xinput1_4.dll backed up automatically.',
  },
  {
    id: 'vise-luau-watch',
    name: 'enable_luau_watch Patch',
    kind: 'luau',
    version: 'built-in',
    author: 'sVIg',
    enabled: true,
    notes: 'Auto-applied by sVIg launcher contract so edited scripts hot-reload safely.',
  },
  {
    id: 'vise-mnk',
    name: 'vise-mnk.asi',
    kind: 'asi',
    version: '0.7.1',
    author: 'VISE',
    enabled: false,
    notes: 'Auto-disabled when native sVIg keyboard & mouse mode is active to prevent double-capture.',
    riskTag: 'mnk-conflict',
  },
  {
    id: 'y540-lod-balance',
    name: 'Leonida Traffic & LOD Guard',
    kind: 'luau',
    version: '1.2.0',
    author: 'community',
    enabled: true,
    notes: 'Caps distant vehicle draw spikes for 4C/8T CPUs and 6 GB VRAM headroom.',
  },
];

export function evaluateModGuardrails(
  mods: ViseModEntry[],
  noModsKillSwitch: boolean,
  kbmEnabled: boolean
): string[] {
  const warnings: string[] = [];
  if (noModsKillSwitch) {
    warnings.push('LARP_NO_MODS=1 is active — all plugins and proxy DLLs are bypassed on launch.');
    return warnings;
  }
  const activeProxies = mods.filter((m) => m.enabled && m.kind === 'dll-proxy');
  if (activeProxies.length > 1) {
    warnings.push(
      `Multiple DLL proxies enabled (${activeProxies.map((m) => m.name).join(', ')}). Keep only one xinput1_4.dll proxy active.`
    );
  }
  const rtxMods = mods.filter((m) => m.enabled && m.riskTag === 'rtx-only');
  if (rtxMods.length > 0) {
    warnings.push(
      `RTX-only mod enabled (${rtxMods.map((m) => m.name).join(', ')}). GTX 1660 Ti (TU116) lacks Tensor & RT Cores.`
    );
  }
  const mnkMod = mods.find((m) => m.enabled && m.riskTag === 'mnk-conflict');
  if (mnkMod && kbmEnabled) {
    warnings.push(
      `${mnkMod.name} is enabled alongside native KBM mode. Auto-disable to avoid double mouse/keyboard hooks.`
    );
  }
  return warnings;
}
