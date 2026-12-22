import { BuiltinPreset, ConfigDoc, HardwareProfile } from './types';
import { isSettingValid, RAW_BLOCK_REGISTRY, REGISTRY } from './registry';

const BASE_GRAPHICS = (
  mode: string,
  rr: boolean,
  boost: boolean,
  lowSpec: boolean,
  beerRr: boolean
): Record<string, string> => ({
  upscaler: 'dlss',
  upscaler_mode: mode,
  rr_mode: 'default',
  fg_backend: 'auto',
  fg_multiplier: '2x',
  latency_mode: boost ? 'reflex_boost' : 'reflex',
  low_memory: lowSpec ? 'on' : 'auto',
  ui_half: 'default',
  vram_limit: lowSpec ? '85' : 'off',
  rr_rt_blend: 'off',
  rt_ultra: beerRr ? 'crisp' : 'off',
  dlss_preset: 'default',
  ray_reconstruction: rr ? 'on' : 'off',
  tree_tessellation: 'off',
  rt_gi_ultra: 'off',
  hair_tile_shadows: 'on',
  aniso_16: 'on',
  weather_fix: 'on',
  rain_fix: 'on',
  water_disturber_order: 'on',
  stream_budget: lowSpec ? '3600' : '0',
  ...(beerRr ? { rr_raw: 'on' } : {}),
});

const Y540_RAW_BASE: Record<string, string> = {
  texture_quality: 'high',
  texture_streaming_quality: 'high',
  lighting_quality: 'high',
  timecycle_quality: 'high',
  water_lighting_quality: 'high',
  water_simulation_quality: 'high',
  water_surface_wave_sim_quality: 'high',
  mirror_quality: 'high',
  vrs_enabled: 'on',
  vehicle_hd_count: '2',
  max_tex_upgrades_per_frame: '10',
  rt_directional_shadows: 'low',
  rt_lod_light_shadows: 'off',
  rt_dynamic_shadows: 'off',
  directional_screen_space_shadow_quality: '2',
};

const Y540_GRAPHICS_BASE: Record<string, string> = {
  upscaler: 'fsr',
  upscaler_mode: 'quality',
  dlss_preset: 'default',
  ray_reconstruction: 'off',
  rr_mode: 'default',
  rr_raw: 'off',
  rr_rt_blend: 'off',
  rt_ultra: 'off',
  rt_gi_ultra: 'off',
  dlss_nr: 'off',
  mfg_unlocker: 'off',
  fg_backend: 'fsr',
  fg_multiplier: '2x',
  fg_camera: 'projection',
  latency_mode: 'reflex_boost',
  frame_warp_with_fg: 'off',
  sharpen_mode: 'cas',
  sharpening: '0.5',
  texture_detail: 'full',
  texture_bias: 'auto',
  aniso_16: 'on',
  hair_tile_shadows: 'on',
  tree_tessellation: 'off',
  weather_fix: 'on',
  rain_fix: 'on',
  water_disturber_order: 'on',
  low_memory: 'on',
  vram_limit: '90',
  card_budget: '5376',
  stream_budget: '3200',
  prewarm_tier: 'full',
  ui_half: 'off',
  directional_shadow_quality: 'high',
  local_shadow_quality: 'medium',
  soft_shadows: 'high',
  volumetrics_quality: 'medium',
  reflection_quality: 'high',
  water_quality: 'high',
};

export const BUILTIN_PRESETS: BuiltinPreset[] = [
  {
    id: 'legion_y540_6gb',
    label: '1080p Fidelity',
    tagline: 'Custom default for GTX 1660 Ti 6 GB: full textures, High lighting/water/reflections, Turing VRS, FSR 2x FG + Reflex Boost.',
    targetHardware: 'Legion Y540 · GTX 1660 Ti 6 GB · i5-9300H',
    console: 'series-s',
    settings: {
      meta: { console: 'series-s' },
      graphics: { ...Y540_GRAPHICS_BASE },
      display: {
        resolution: '1920x1080',
        window_mode: 'borderless',
        frame_pacing: 'auto_vrr',
        hdr: 'on',
        hdr_auto: 'on',
        hdr_tonemap: 'renodx',
        hdr_paper_white: '203',
        no_tearing: 'off',
        vsync: 'off',
        sync_interval: '0',
      },
      controls: {
        kbm_enabled: 'on',
        mixed_input: 'off',
        prompts: 'keys',
        ds_haptics: 'off',
        ds_ps5_feel: 'off',
        ds_triggers: 'off',
        ds_trigger_rumble: 'off',
        ds_speaker: 'off',
        ds_police_radio: 'off',
        ds_lightbar: 'off',
        ds_touchpad_map: 'off',
      },
      addons: {
        ultimate_edition: 'on',
        vice_city_pack: 'on',
      },
      ui: {
        perf_overlay: 'mini',
        perf_overlay_style: 'modern',
        panel_corner: 'top-right',
      },
      raw_block: { ...Y540_RAW_BASE },
    },
  },
  {
    id: 'legion_y540_1440p_hdr',
    label: '1440p Crisp HDR',
    tagline: 'Native R27qe Gen2 1440p output with FSR Balanced, CAS 0.7 sharpening, and tightened 2900 MB streaming budget.',
    targetHardware: 'Legion Y540 · 1440p 200 Hz HDR Panel',
    console: 'series-s',
    settings: {
      meta: { console: 'series-s' },
      graphics: {
        ...Y540_GRAPHICS_BASE,
        upscaler_mode: 'balanced',
        sharpening: '0.7',
        stream_budget: '2900',
        soft_shadows: 'medium',
        volumetrics_quality: 'low',
      },
      display: {
        resolution: '2560x1440',
        window_mode: 'borderless',
        frame_pacing: 'auto_vrr',
        hdr: 'on',
        hdr_auto: 'on',
        hdr_tonemap: 'renodx',
        hdr_paper_white: '203',
        no_tearing: 'off',
        vsync: 'off',
        sync_interval: '0',
      },
      raw_block: {
        ...Y540_RAW_BASE,
        vehicle_hd_count: '1',
        max_tex_upgrades_per_frame: '5',
        directional_screen_space_shadow_quality: '1',
      },
    },
  },
  {
    id: 'legion_y540_max_smooth',
    label: '1080p Max Smooth',
    tagline: 'Prioritizes 4C/8T i5-9300H stability and frametimes with FSR Performance and lighter shadows/volumetrics.',
    targetHardware: 'Legion Y540 · Heavy Traffic / High FPS',
    console: 'series-s',
    settings: {
      meta: { console: 'series-s' },
      graphics: {
        ...Y540_GRAPHICS_BASE,
        upscaler_mode: 'perf',
        sharpening: '0.6',
        stream_budget: '2800',
        directional_shadow_quality: 'medium',
        local_shadow_quality: 'low',
        soft_shadows: 'low',
        volumetrics_quality: 'low',
        reflection_quality: 'medium',
      },
      display: {
        resolution: '1920x1080',
        window_mode: 'borderless',
        frame_pacing: 'auto_vrr',
        hdr: 'on',
        hdr_auto: 'on',
        hdr_tonemap: 'renodx',
        hdr_paper_white: '203',
        no_tearing: 'off',
        vsync: 'off',
        sync_interval: '0',
      },
      raw_block: {
        ...Y540_RAW_BASE,
        texture_streaming_quality: 'medium',
        water_lighting_quality: 'medium',
        water_simulation_quality: 'medium',
        water_surface_wave_sim_quality: 'medium',
        mirror_quality: 'medium',
        vehicle_hd_count: '1',
        max_tex_upgrades_per_frame: '5',
        directional_screen_space_shadow_quality: '1',
      },
    },
  },
  {
    id: 'ps5_pro',
    label: 'PS5 Pro',
    tagline: 'Balanced 12-16 GB build with Beer RR, high texture streaming, and ultra character textures.',
    targetHardware: '12-16 GB VRAM · RTX 4070 Ti / 4080 / 5070 Ti',
    console: 'series-x',
    settings: {
      meta: { console: 'series-x' },
      graphics: {
        ...BASE_GRAPHICS('balanced', true, true, false, true),
        reflection_quality: 'high',
        directional_shadow_quality: 'high',
        local_shadow_quality: 'medium',
        soft_shadows: 'high',
        water_quality: 'high',
        volumetrics_quality: 'high',
      },
      raw_block: {
        lighting_quality: 'high',
        particle_quality: 'high',
        subsurface_scatter_quality: 'high',
        tessellation: 'high',
        texture_quality: 'high',
        async_compute_enabled: 'off',
        damage_models_enabled: 'on',
        decal_quality: 'high',
        deepsurface_quality: 'high',
        fur_display_quality: 'high',
        hair_gpu_memory_budget: 'high',
        hair_simulation_quality: 'high',
        max_tex_upgrades_per_frame: '20',
        texture_streaming_quality: 'high',
        ped_max_texture_quality: 'ultra',
        ped_prop_max_texture_quality: 'ultra',
        pom_quality: 'high',
        shadow_alpha_shadow_quality: 'high',
        shadow_alpha_tinted_shadows: 'on',
        shadow_grass_shadows: 'high',
        shadow_long_shadows: 'on',
        shadow_particle_shadows: 'on',
        vehicle_max_texture_quality: 'ultra',
        vehicle_hd_count: '2',
        volumetrics_lighting_quality: 'medium',
        volumetrics_raymarch_resolution_unclamped: 'on',
        water_lighting_quality: 'high',
        water_simulation_quality: 'high',
        water_surface_wave_sim_quality: 'high',
        weapon_max_texture_quality: 'high',
        map_msaa: 'on',
        vrs_enabled: 'off',
        timecycle_quality: 'medium',
        bvh_quality: 'ultra',
        rt_directional_shadows: 'low',
        rt_lod_light_shadows: 'on',
        rt_dynamic_shadows: 'on',
        global_illumination_quality: 'high',
        mirror_quality: 'high',
        directional_screen_space_shadow_quality: '2',
      },
    },
  },
  {
    id: 'high_end_pc',
    label: 'High End PC',
    tagline: 'Full ultra raw block, Beer RR, Ultra+ BVH, and maximum streaming upgrades per frame.',
    targetHardware: '16-32 GB VRAM · RTX 4090 / 5080 / 5090',
    console: 'series-x',
    settings: {
      meta: { console: 'series-x' },
      graphics: {
        ...BASE_GRAPHICS('balanced', true, true, false, true),
        reflection_quality: 'ultra',
        directional_shadow_quality: 'ultra',
        local_shadow_quality: 'ultra',
        soft_shadows: 'ultra',
        water_quality: 'high',
        volumetrics_quality: 'ultra',
      },
      raw_block: {
        lighting_quality: 'ultra',
        particle_quality: 'ultra',
        subsurface_scatter_quality: 'ultra',
        tessellation: 'ultra',
        texture_quality: 'ultra',
        async_compute_enabled: 'off',
        damage_models_enabled: 'on',
        decal_quality: 'ultra',
        deepsurface_quality: 'high',
        fur_display_quality: 'ultra',
        hair_gpu_memory_budget: 'ultra',
        hair_simulation_quality: 'ultra',
        max_tex_upgrades_per_frame: '40',
        texture_streaming_quality: 'ultra',
        ped_max_texture_quality: 'ultra',
        ped_prop_max_texture_quality: 'ultra',
        pom_quality: 'ultra',
        shadow_alpha_shadow_quality: 'high',
        shadow_alpha_tinted_shadows: 'on',
        shadow_grass_shadows: 'ultra',
        shadow_long_shadows: 'on',
        shadow_particle_shadows: 'on',
        ssro_sample_count: '8',
        vehicle_lod_bias: '-0.5',
        vehicle_max_texture_quality: 'ultra',
        vehicle_hd_count: '8',
        volumetrics_lighting_quality: 'ultra',
        volumetrics_raymarch_resolution_unclamped: 'on',
        water_lighting_quality: 'ultra',
        water_simulation_quality: 'ultra',
        water_surface_wave_sim_quality: 'ultra',
        water_tessellation_quality: 'ultra',
        weapon_max_texture_quality: 'ultra',
        map_msaa: 'on',
        vrs_enabled: 'off',
        timecycle_quality: 'ultra',
        manual_mip_bias: '0',
        bvh_quality: 'ultra+',
        rt_directional_shadows: 'low',
        rt_lod_light_shadows: 'on',
        rt_dynamic_shadows: 'on',
        global_illumination_quality: 'high',
        mirror_quality: 'ultra',
        directional_screen_space_shadow_quality: '3',
      },
    },
  },
  {
    id: 'series_x',
    label: 'Series X',
    tagline: 'Console baseline with quality upscaling and Reflex Boost enabled.',
    targetHardware: '12 GB VRAM · RTX 3080 / 4070 / RX 7800 XT',
    console: 'series-x',
    settings: {
      meta: { console: 'series-x' },
      graphics: BASE_GRAPHICS('quality', false, true, false, false),
    },
  },
  {
    id: 'series_s',
    label: 'Series S',
    tagline: 'Smaller GPU heaps and ray-tracing pools for smoother stability on mid-range GPUs.',
    targetHardware: '8-12 GB VRAM · RTX 3060 Ti / RX 6700 XT / Arc B580',
    console: 'series-s',
    settings: {
      meta: { console: 'series-s' },
      graphics: BASE_GRAPHICS('balanced', false, false, false, false),
    },
  },
  {
    id: 'low_spec_8gb',
    label: 'Low Spec 8 GB',
    tagline: 'Enables Low RAM mode, 85% VRAM cap, and 3600 MB streaming budget while keeping UI full-res.',
    targetHardware: '8 GB VRAM · 16 GB RAM · Entry RTX/Radeon',
    console: 'series-s',
    settings: {
      meta: { console: 'series-s' },
      graphics: BASE_GRAPHICS('quality', false, false, true, false),
    },
  },
];

export const HARDWARE_PROFILES: HardwareProfile[] = [
  {
    id: 'legion_y540_1660ti',
    name: 'Legion Y540 · GTX 1660 Ti (5.83 GiB)',
    vendor: 'nvidia',
    gpuArch: 'Turing TU116 (no Tensor / no RT)',
    vramMiB: 5970,
    ramGiB: 16,
    cpuArch: 'x86-64-v3',
    maxMfgMultiplier: 2,
    rtx50: false,
    rtx40: false,
    supportsDlss: false,
    supportsRr: false,
    supportsStreamline: false,
    supportsXefg: false,
    refreshHz: 200,
    hdrCapable: true,
    developerMode: true,
    nvShaderHeapMiB: 512,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 44,
  },
  {
    id: 'rtx5090_32gb',
    name: 'NVIDIA RTX 5090 (32 GB)',
    vendor: 'nvidia',
    gpuArch: 'Blackwell SM120',
    vramMiB: 32768,
    ramGiB: 64,
    cpuArch: 'zen5',
    maxMfgMultiplier: 6,
    rtx50: true,
    rtx40: false,
    supportsDlss: true,
    supportsRr: true,
    supportsStreamline: true,
    supportsXefg: false,
    refreshHz: 240,
    hdrCapable: true,
    developerMode: true,
    nvShaderHeapMiB: 2048,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 72,
  },
  {
    id: 'rtx4080_16gb',
    name: 'NVIDIA RTX 4080 (16 GB)',
    vendor: 'nvidia',
    gpuArch: 'Ada Lovelace',
    vramMiB: 16384,
    ramGiB: 32,
    cpuArch: 'zen5',
    maxMfgMultiplier: 6,
    rtx50: false,
    rtx40: true,
    supportsDlss: true,
    supportsRr: true,
    supportsStreamline: true,
    supportsXefg: false,
    refreshHz: 144,
    hdrCapable: true,
    developerMode: true,
    nvShaderHeapMiB: 2048,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 58,
  },
  {
    id: 'rtx3080_12gb',
    name: 'NVIDIA RTX 3080 (12 GB)',
    vendor: 'nvidia',
    gpuArch: 'Ampere',
    vramMiB: 12288,
    ramGiB: 32,
    cpuArch: 'x86-64-v3',
    maxMfgMultiplier: 2,
    rtx50: false,
    rtx40: false,
    supportsDlss: true,
    supportsRr: true,
    supportsStreamline: true,
    supportsXefg: false,
    refreshHz: 120,
    hdrCapable: true,
    developerMode: true,
    nvShaderHeapMiB: 512,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 46,
  },
  {
    id: 'rtx3060_8gb',
    name: 'NVIDIA RTX 3060 (8 GB)',
    vendor: 'nvidia',
    gpuArch: 'Ampere',
    vramMiB: 8192,
    ramGiB: 16,
    cpuArch: 'x86-64-v3',
    maxMfgMultiplier: 2,
    rtx50: false,
    rtx40: false,
    supportsDlss: true,
    supportsRr: false,
    supportsStreamline: true,
    supportsXefg: false,
    refreshHz: 60,
    hdrCapable: false,
    developerMode: false,
    nvShaderHeapMiB: 512,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 35,
  },
  {
    id: 'rx9070xt_16gb',
    name: 'AMD RX 9070 XT (16 GB)',
    vendor: 'amd',
    gpuArch: 'RDNA 4',
    vramMiB: 16384,
    ramGiB: 32,
    cpuArch: 'zen5',
    maxMfgMultiplier: 2,
    rtx50: false,
    rtx40: false,
    supportsDlss: false,
    supportsRr: false,
    supportsStreamline: false,
    supportsXefg: false,
    refreshHz: 165,
    hdrCapable: true,
    developerMode: true,
    nvShaderHeapMiB: 0,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 56,
  },
  {
    id: 'rx6700xt_12gb',
    name: 'AMD RX 6700 XT (12 GB)',
    vendor: 'amd',
    gpuArch: 'RDNA 2',
    vramMiB: 12288,
    ramGiB: 16,
    cpuArch: 'x86-64-v3',
    maxMfgMultiplier: 2,
    rtx50: false,
    rtx40: false,
    supportsDlss: false,
    supportsRr: false,
    supportsStreamline: false,
    supportsXefg: false,
    refreshHz: 144,
    hdrCapable: false,
    developerMode: true,
    nvShaderHeapMiB: 0,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 42,
  },
  {
    id: 'arc_b580_12gb',
    name: 'Intel Arc B580 (12 GB)',
    vendor: 'intel',
    gpuArch: 'Battlemage',
    vramMiB: 12288,
    ramGiB: 32,
    cpuArch: 'x86-64-v3',
    maxMfgMultiplier: 4,
    rtx50: false,
    rtx40: false,
    supportsDlss: false,
    supportsRr: false,
    supportsStreamline: false,
    supportsXefg: true,
    refreshHz: 120,
    hdrCapable: true,
    developerMode: true,
    nvShaderHeapMiB: 0,
    externalCap: false,
    mouseInput: true,
    baseFpsEstimate: 40,
  },
];

export function recommendPresetForHardware(hw: HardwareProfile): BuiltinPreset['id'] {
  if (hw.id === 'legion_y540_1660ti' || hw.vramMiB <= 6144) return 'legion_y540_6gb';
  if (hw.vramMiB >= 24576 && hw.supportsDlss) return 'high_end_pc';
  if (hw.vramMiB >= 16384 && hw.supportsDlss) return 'ps5_pro';
  if (hw.vramMiB >= 12288 && hw.supportsDlss) return 'series_x';
  if (hw.vramMiB <= 8192) return 'low_spec_8gb';
  return 'series_s';
}

export function createInitialConfig(): ConfigDoc {
  const doc: ConfigDoc = {};
  for (const def of REGISTRY) {
    if (!doc[def.section]) doc[def.section] = {};
    doc[def.section][def.key] = def.defaultValue;
  }
  const initialPreset = BUILTIN_PRESETS[0]; // legion_y540_6gb
  return applyPreset(doc, initialPreset);
}

/**
 * Mirrors crates/larp-settings-core/src/presets.rs::apply_preset:
 * Resets PresetScope::Quality settings and [raw_block], while preserving
 * PresetScope::UserPersonal settings (like manual card_budget, display, HDR, controls).
 */
export function applyPreset(current: ConfigDoc, preset: BuiltinPreset): ConfigDoc {
  const next: ConfigDoc = {};
  for (const [sec, kv] of Object.entries(current)) {
    if (sec === 'raw_block') continue;
    next[sec] = { ...kv };
  }

  for (const def of REGISTRY) {
    if (def.presetScope === 'Quality') {
      if (!next[def.section]) next[def.section] = {};
      next[def.section][def.key] = def.defaultValue;
    }
  }

  if (preset.settings.raw_block) {
    next.raw_block = { ...preset.settings.raw_block };
  }

  for (const [sec, kv] of Object.entries(preset.settings)) {
    if (sec === 'raw_block') continue;
    if (!next[sec]) next[sec] = {};
    for (const [k, v] of Object.entries(kv)) {
      next[sec][k] = v;
    }
  }

  if (!next.meta) next.meta = {};
  next.meta.profile = preset.id;
  return next;
}

export function detectActivePreset(doc: ConfigDoc): BuiltinPreset['id'] | 'custom' {
  for (const preset of BUILTIN_PRESETS) {
    const graphicsMatch = Object.entries(preset.settings.graphics ?? {}).every(
      ([k, v]) => (doc.graphics?.[k] ?? '').toLowerCase() === v.toLowerCase()
    );
    const consoleMatch =
      (doc.meta?.console ?? 'series-s') === (preset.settings.meta?.console ?? 'series-s');
    if (!graphicsMatch || !consoleMatch) continue;

    const presetRaw = preset.settings.raw_block ?? {};
    const docRaw = doc.raw_block ?? {};
    const rawKeys = new Set([...Object.keys(presetRaw), ...Object.keys(docRaw)]);
    let rawMatch = true;
    for (const k of rawKeys) {
      if ((presetRaw[k] ?? '') !== (docRaw[k] ?? '')) {
        rawMatch = false;
        break;
      }
    }
    if (rawMatch) return preset.id;
  }
  return 'custom';
}

function formatTomlValue(value: string): string {
  if (value === 'on' || value === 'true') return 'true';
  if (value === 'off' || value === 'false') return 'false';
  if (/^-?\d+(\.\d+)?$/.test(value)) return value;
  return `"${value.replace(/"/g, '\\"')}"`;
}

export function exportLmbToml(doc: ConfigDoc, onlyNonDefault = false): string {
  const sections: string[] = ['meta', 'graphics', 'display', 'controls', 'ui', 'achievements', 'addons', 'raw_block'];
  const lines: string[] = [
    '# Generated by sVIg (Legion Y540-15IRH · GTX 1660 Ti 6 GB · KernelOS 11 23H2)',
    '',
  ];

  for (const section of sections) {
    const entries = doc[section];
    if (!entries) continue;
    const filtered = Object.entries(entries).filter(([k, v]) => {
      if (!onlyNonDefault || section === 'raw_block' || section === 'meta') return v !== '';
      const def = REGISTRY.find((d) => d.section === section && d.key === k);
      return def ? v !== def.defaultValue : v !== '';
    });
    if (filtered.length === 0) continue;
    lines.push(`[${section}]`);
    for (const [k, v] of filtered) {
      lines.push(`${k} = ${formatTomlValue(v)}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

export function exportPortablePresetToml(doc: ConfigDoc, name: string): string {
  const lines: string[] = ['# sVIg portable preset export (personal paths & VRAM budget stripped)', '', '[meta]', `name = "${name.replace(/"/g, '\\"')}"`];
  if (doc.meta?.console) {
    lines.push(`console = "${doc.meta.console}"`);
  }
  lines.push('');

  const graphicsEntries = Object.entries(doc.graphics ?? {}).filter(([k, v]) => {
    const def = REGISTRY.find((d) => d.section === 'graphics' && d.key === k);
    return def && def.presetScope === 'Quality' && def.kind.type !== 'text' && v !== '';
  });
  if (graphicsEntries.length > 0) {
    lines.push('[graphics]');
    for (const [k, v] of graphicsEntries) {
      lines.push(`${k} = ${formatTomlValue(v)}`);
    }
    lines.push('');
  }

  const rawEntries = Object.entries(doc.raw_block ?? {}).filter(([, v]) => v !== '');
  if (rawEntries.length > 0) {
    lines.push('[raw_block]');
    for (const [k, v] of rawEntries) {
      lines.push(`${k} = ${formatTomlValue(v)}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

export function exportEnvIni(doc: ConfigDoc): string {
  const g = doc.graphics ?? {};
  const d = doc.display ?? {};
  const c = doc.controls ?? {};
  const ui = doc.ui ?? {};

  const rows: Array<[string, string]> = [];
  if (g.upscaler) rows.push(['LARP_UPSCALER', g.upscaler]);
  if (g.upscaler_mode) rows.push(['LARP_UPSCALER_SCALE', g.upscaler_mode.replace('-', ' ')]);
  if (g.fg_multiplier && g.fg_multiplier !== 'off') {
    rows.push(['LARP_FRAME_GENERATION', g.fg_multiplier]);
  }
  if (g.fg_backend && g.fg_backend !== 'auto') {
    const map: Record<string, string> = {
      dlss_streamline: 'streamline',
      dlss_ngx: 'ngx',
      fsr: 'fsr',
      xess: 'xess',
      mvfg: 'mvfg',
    };
    rows.push(['LARP_FG_BACKEND', map[g.fg_backend] ?? g.fg_backend]);
  }
  if (g.latency_mode) {
    const map: Record<string, string> = {
      off: 'off',
      reflex: 'on',
      reflex_boost: 'boost',
      frame_warp: 'frame_warp',
    };
    rows.push(['LARP_REFLEX', map[g.latency_mode] ?? g.latency_mode]);
  }
  if (g.sharpening && g.sharpening !== '0') {
    rows.push(['LARP_SHARPENING', g.sharpening]);
  }
  if (g.texture_detail && g.texture_detail !== 'full') {
    rows.push(['LARP_TEXTURE_DETAIL', g.texture_detail]);
  }
  if (g.rr_raw === 'on') rows.push(['LARP_RR_RAW', '1']);
  if (g.mfg_unlocker === 'off') rows.push(['LARP_MFG_UNLOCKER', '0']);
  if (g.low_memory === 'on') {
    rows.push(['LARP_PREWARM_TIER', 'essential']);
    rows.push(['LARP_KEEP_DRAWN_PIPELINES', '1']);
    rows.push(['LARP_KEEP_LASTING_PIPELINES', '0']);
    rows.push(['LARP_SHED_DXIL', '1']);
    rows.push(['LARP_INFLATE_CACHE_MB', '0']);
    rows.push(['LARP_TEX_UPLOAD_BOUND_MB', '64']);
    rows.push(['LARP_COPY_SLABS_MB', '64']);
    rows.push(['LARP_WC_KEEP', '16']);
    rows.push(['MIMALLOC_PURGE_DELAY', '10']);
  }
  if (d.resolution && d.resolution !== 'match_monitor') {
    rows.push(['LARP_RESOLUTION', d.resolution]);
  }
  if (d.window_mode) rows.push(['LARP_DISPLAY_MODE', d.window_mode]);
  if (d.frame_rate && d.frame_rate !== '0') rows.push(['LARP_FRAME_RATE', d.frame_rate]);
  if (d.hdr === 'on') rows.push(['LARP_HDR', '1']);
  if (d.hdr_paper_white && d.hdr === 'on') rows.push(['LARP_HDR_PAPER_WHITE', d.hdr_paper_white]);
  if (d.hdr_peak_nits && d.hdr_peak_nits !== '0' && d.hdr === 'on') {
    rows.push(['LARP_HDR_MAX_NITS', d.hdr_peak_nits]);
  }
  if (d.no_tearing === 'on') rows.push(['LARP_NO_TEARING', '1']);
  if (c.prompts && c.prompts !== 'auto') rows.push(['LARP_PROMPTS', c.prompts]);
  if (c.mixed_input === 'off') rows.push(['LARP_MIXED_INPUT', '0']);
  if (c.first_person === 'on') rows.push(['LARP_FIRST_PERSON', '1']);
  if (ui.perf_overlay && ui.perf_overlay !== 'off') {
    rows.push(['LARP_PERF_OVERLAY', ui.perf_overlay]);
  }

  return (
    '# Effective env.ini overrides exported from LMB Launcher\n' +
    rows.map(([k, v]) => `${k}=${v}`).join('\n') +
    '\n'
  );
}

function looksLikePath(value: string): boolean {
  return (
    value.includes('\\') ||
    value.startsWith('/') ||
    value.startsWith('~') ||
    value.includes('://') ||
    /^[a-zA-Z]:/.test(value)
  );
}

export interface ImportResult {
  name: string;
  appliedCount: number;
  strippedKeys: string[];
  configPatch: ConfigDoc;
  error?: string;
}

export function importPresetToml(rawText: string): ImportResult {
  const lines = rawText.split(/\r?\n/);
  let currentSection = '';
  let name = 'Imported';
  const patch: ConfigDoc = {};
  const stripped: string[] = [];
  let appliedCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].split('#')[0].trim();
    if (!line) continue;

    const secMatch = line.match(/^\[([a-zA-Z0-9_.-]+)\]$/);
    if (secMatch) {
      currentSection = secMatch[1];
      continue;
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_.-]+)\s*=\s*(.+)$/);
    if (!kvMatch) {
      return {
        name,
        appliedCount: 0,
        strippedKeys: [],
        configPatch: {},
        error: `Syntax error on line ${i + 1}: "${line}"`,
      };
    }

    const key = kvMatch[1];
    let val = kvMatch[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val === 'true') val = 'on';
    if (val === 'false') val = 'off';

    if (currentSection === 'meta' && key === 'name') {
      name = val || 'Imported';
      continue;
    }

    if (looksLikePath(val) || key === 'card_budget' || key === 'profile') {
      stripped.push(`${currentSection}.${key}`);
      continue;
    }

    const validRaw =
      currentSection === 'raw_block' &&
      RAW_BLOCK_REGISTRY.some((r) => r.key === key) &&
      isSettingValid('raw_block', key, val);

    const def = REGISTRY.find((d) => d.section === currentSection && d.key === key);
    const validStd =
      def &&
      def.kind.type !== 'text' &&
      (def.surface === 'Both' || def.presetScope === 'Quality') &&
      isSettingValid(currentSection, key, val);

    if (validRaw || validStd) {
      if (!patch[currentSection]) patch[currentSection] = {};
      patch[currentSection][key] = val;
      appliedCount++;
    } else {
      stripped.push(`${currentSection}.${key}`);
    }
  }

  if (appliedCount === 0) {
    return {
      name,
      appliedCount: 0,
      strippedKeys: stripped,
      configPatch: {},
      error: 'Preset contains no portable settings.',
    };
  }

  return {
    name,
    appliedCount,
    strippedKeys: stripped,
    configPatch: patch,
  };
}
