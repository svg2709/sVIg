import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENT_CATALOG,
  BASE_ACHIEVEMENT_COUNT,
  PLATINUM_ID,
  summarizeAchievements,
  toggleAchievementUnlock,
  TOTAL_GAMERSCORE,
} from './achievements';
import {
  applyPreset,
  BUILTIN_PRESETS,
  createInitialConfig,
  detectActivePreset,
  HARDWARE_PROFILES,
} from './presets';
import { evaluateConflicts } from './conflicts';
import { simulateTelemetry } from './systemProfile';
import { evaluateModGuardrails, INITIAL_VISE_MODS } from './viseMods';

test('default config applies legion_y540_6gb with exact hardware-safe settings', () => {
  const cfg = createInitialConfig();
  assert.equal(detectActivePreset(cfg), 'legion_y540_6gb');
  assert.equal(cfg.meta?.console, 'series-s');
  assert.equal(cfg.graphics?.upscaler, 'fsr');
  assert.equal(cfg.graphics?.upscaler_mode, 'quality');
  assert.equal(cfg.graphics?.fg_backend, 'fsr');
  assert.equal(cfg.graphics?.fg_multiplier, '2x');
  assert.equal(cfg.graphics?.latency_mode, 'reflex_boost');
  assert.equal(cfg.graphics?.low_memory, 'on');
  assert.equal(cfg.graphics?.vram_limit, '90');
  assert.equal(cfg.graphics?.card_budget, '5376');
  assert.equal(cfg.graphics?.stream_budget, '3200');
  assert.equal(cfg.graphics?.ui_half, 'off');
  assert.equal(cfg.graphics?.prewarm_tier, 'full');
  assert.equal(cfg.graphics?.ray_reconstruction, 'off');
  assert.equal(cfg.graphics?.rt_gi_ultra, 'off');
  assert.equal(cfg.graphics?.dlss_nr, 'off');
  assert.equal(cfg.graphics?.mfg_unlocker, 'off');
  assert.equal(cfg.display?.resolution, '1920x1080');
  assert.equal(cfg.display?.hdr, 'on');
  assert.equal(cfg.addons?.ultimate_edition, 'on');
  assert.equal(cfg.addons?.vice_city_pack, 'on');
  assert.equal(cfg.controls?.prompts, 'keys');
  assert.equal(cfg.controls?.ds_haptics, 'off');
  assert.equal(cfg.raw_block?.vrs_enabled, 'on');
});

test('quick preset switching preserves user defaults and detects active preset', () => {
  let cfg = createInitialConfig();
  const hdrPreset = BUILTIN_PRESETS.find((p) => p.id === 'legion_y540_1440p_hdr')!;
  cfg = applyPreset(cfg, hdrPreset);
  assert.equal(detectActivePreset(cfg), 'legion_y540_1440p_hdr');
  assert.equal(cfg.display?.resolution, '2560x1440');
  assert.equal(cfg.graphics?.upscaler_mode, 'balanced');
  assert.equal(cfg.addons?.ultimate_edition, 'on');
});

test('scenario simulator flags elevated undervolt risk during full shader prewarm', () => {
  const cfg = createInitialConfig();
  const idle = simulateTelemetry(cfg, 'idle');
  const prewarm = simulateTelemetry(cfg, 'prewarm');
  assert.equal(idle.undervoltRisk, 'normal');
  assert.equal(prewarm.undervoltRisk, 'high');
  assert.equal(prewarm.isPrewarming, true);
  assert.ok(idle.vramUsedMiB < prewarm.vramUsedMiB);
});

test('conflict solver emits Y540 advisories and flags RTX-only toggles on TU116', () => {
  const y540 = HARDWARE_PROFILES.find((h) => h.id === 'legion_y540_1660ti')!;
  const cleanCfg = createInitialConfig();
  const baseFindings = evaluateConflicts(cleanCfg, y540);
  assert.ok(baseFindings.some((f) => f.id === 'y540.swap_9gib'));
  assert.ok(baseFindings.some((f) => f.id === 'os.kernelos_23h2'));
  assert.equal(baseFindings.some((f) => f.id === 'gpu.tu116_rtx_only'), false);

  const badCfg = {
    ...cleanCfg,
    graphics: { ...cleanCfg.graphics, rt_gi_ultra: 'on', dlss_nr: 'on' },
  };
  const badFindings = evaluateConflicts(badCfg, y540);
  assert.ok(badFindings.some((f) => f.id === 'gpu.tu116_rtx_only'));
});

test('achievement catalog has exact 55 entries summing to 1000G and auto-unlocks Mythic at 54/54', () => {
  assert.equal(ACHIEVEMENT_CATALOG.length, 55);
  const baseScore = ACHIEVEMENT_CATALOG.filter((e) => e.id !== PLATINUM_ID).reduce(
    (sum, e) => sum + e.gamerscore,
    0
  );
  assert.equal(baseScore, TOTAL_GAMERSCORE);

  let state = {};
  for (let id = 1; id <= BASE_ACHIEVEMENT_COUNT; id++) {
    state = toggleAchievementUnlock(state, id, '2026-12-22T00:00:00.000Z');
  }
  const summary = summarizeAchievements(state);
  assert.equal(summary.unlockedBase, BASE_ACHIEVEMENT_COUNT);
  assert.equal(summary.gamerscore, TOTAL_GAMERSCORE);
  assert.equal(summary.platinumUnlocked, true);
});

test('VISE guardrails flag KBM conflict and bypass cleanly under LARP_NO_MODS', () => {
  const clean = evaluateModGuardrails(INITIAL_VISE_MODS, false, true);
  assert.equal(clean.length, 0);

  const withMnk = INITIAL_VISE_MODS.map((m) => (m.id === 'vise-mnk' ? { ...m, enabled: true } : m));
  const flagged = evaluateModGuardrails(withMnk, false, true);
  assert.ok(flagged.some((msg) => msg.includes('vise-mnk.asi')));

  const bypassed = evaluateModGuardrails(withMnk, true, true);
  assert.equal(bypassed.length, 1);
  assert.ok(bypassed[0].includes('LARP_NO_MODS=1'));
});
