import { ConflictFinding, ConfigDoc, HardwareProfile } from './types';

/**
 * Evaluates runtime compatibility and conflict rules grounded in
 * launcher/compat/v0.6/conflicts.json and docs/troubleshooting-and-crashes.md.
 */
export function evaluateConflicts(
  doc: ConfigDoc,
  hw: HardwareProfile
): ConflictFinding[] {
  const findings: ConflictFinding[] = [];
  const g = doc.graphics ?? {};
  const d = doc.display ?? {};
  const meta = doc.meta ?? {};

  const fgMult = g.fg_multiplier ?? 'off';
  const fgActive = fgMult !== 'off';
  const fgNum = fgActive ? Number(fgMult.replace('x', '')) : 1;
  const fgBackend = g.fg_backend ?? 'auto';
  const upscaler = g.upscaler ?? 'dlss';
  const upscalerMode = g.upscaler_mode ?? 'quality';
  const rr = g.ray_reconstruction === 'on';
  const rrRaw = g.rr_raw === 'on';
  const latencyMode = g.latency_mode ?? 'reflex';
  const vsync = d.vsync === 'on';
  const syncInterval = Number(d.sync_interval ?? '0');
  const resolution = d.resolution ?? 'match_monitor';

  // 0. Legion Y540 / KernelOS 11 23H2 & TU116 non-blocking advisories
  if (hw.id === 'legion_y540_1660ti') {
    findings.push({
      id: 'y540.swap_9gib',
      kind: 'S',
      severity: 'warning',
      title: 'Pagefile / swap is 9.00 GiB (recommend System Managed or 32 GiB)',
      reason:
        'With 15.88 GiB physical RAM, full shader prewarming and heavy Vice City streaming can push commit memory past 24 GiB and trigger 0xC0000409. Expand pagefile on D:\\ or E:\\ SSD.',
      copyLabel: 'Copy Admin command',
      copyCmd: 'SystemPropertiesPerformance.exe',
    });

    findings.push({
      id: 'os.kernelos_23h2',
      kind: 'S',
      severity: 'info',
      title: 'KernelOS 11 23H2 (build 22631.7219) checklist',
      reason:
        'Custom stripped 23H2 build: verify VC++ x64 (2015–2022), HAGS enabled, NVIDIA shader cache >= 2048 MiB, and Windows Sonic spatial audio for best stability.',
      copyLabel: 'Copy nv-profile',
      copyCmd: 'bin\\larp.exe nv-profile --mb 2048',
    });

    if (
      g.dlss_nr === 'on' ||
      g.rt_gi_ultra === 'on' ||
      (g.rt_ultra && g.rt_ultra !== 'off') ||
      g.mfg_unlocker !== 'off'
    ) {
      findings.push({
        id: 'gpu.tu116_rtx_only',
        kind: 'H',
        severity: 'error',
        title: 'RTX-only features enabled on GTX 1660 Ti (TU116)',
        reason:
          'TU116 has no Tensor or RT Cores. Disable DLSS 5 NR, RT GI Ultra, Beer RR, and MFG Unlocker to prevent stalls or crashes.',
        fixLabel: 'Disable RTX features',
        fix: [
          { section: 'graphics', key: 'ray_reconstruction', value: 'off' },
          { section: 'graphics', key: 'rr_raw', value: 'off' },
          { section: 'graphics', key: 'rt_gi_ultra', value: 'off' },
          { section: 'graphics', key: 'rt_ultra', value: 'off' },
          { section: 'graphics', key: 'dlss_nr', value: 'off' },
          { section: 'graphics', key: 'mfg_unlocker', value: 'off' },
        ],
      });
    }

    if (
      doc.controls?.ds_haptics === 'on' ||
      doc.controls?.ds_triggers === 'on' ||
      doc.controls?.ds_speaker === 'on' ||
      doc.controls?.ds_police_radio === 'on'
    ) {
      findings.push({
        id: 'controls.dualsense_active',
        kind: 'S',
        severity: 'info',
        title: 'DualSense-only features active (KBM primary rig)',
        reason:
          'Turning off unused DualSense haptics/triggers/speaker removes extra polling overhead when playing on keyboard & mouse.',
        fixLabel: 'Disable DualSense',
        fix: [
          { section: 'controls', key: 'ds_haptics', value: 'off' },
          { section: 'controls', key: 'ds_ps5_feel', value: 'off' },
          { section: 'controls', key: 'ds_triggers', value: 'off' },
          { section: 'controls', key: 'ds_trigger_rumble', value: 'off' },
          { section: 'controls', key: 'ds_speaker', value: 'off' },
          { section: 'controls', key: 'ds_police_radio', value: 'off' },
          { section: 'controls', key: 'ds_lightbar', value: 'off' },
          { section: 'controls', key: 'ds_touchpad_map', value: 'off' },
          { section: 'controls', key: 'prompts', value: 'keys' },
        ],
      });
    }
  }

  // 1. Unsupported 16:10 resolution note
  if (['1920x1200', '2560x1600'].includes(resolution)) {
    findings.push({
      id: 'display.aspect_16_10',
      kind: 'H',
      severity: 'error',
      title: '16:10 resolution is not accepted by LARP_RESOLUTION',
      reason: `${resolution} triggers the retail UI render-target pool check (+0x247af2d). Use 16:9 (2560x1440 / 1920x1080) or supported 21:9/32:9 ultrawide.`,
      fixLabel: 'Use 1920x1080',
      fix: [{ section: 'display', key: 'resolution', value: '1920x1080' }],
    });
  }

  // 2. NVIDIA Driver Shader Heap warning
  if (hw.vendor === 'nvidia' && hw.nvShaderHeapMiB < 1024) {
    findings.push({
      id: 'nv.shader_heap',
      kind: 'S',
      severity: 'warning',
      title: `NVIDIA driver shader heap is ${hw.nvShaderHeapMiB} MiB`,
      reason:
        'Default 512 MiB heap commonly overflows after loading ~2,200+ RT/compute pipelines, causing DXGI_ERROR_DEVICE_REMOVED (0x887A0005). Run larp.exe nv-profile --mb 2048 as Admin.',
      copyLabel: 'Copy Admin command',
      copyCmd: 'bin\\larp.exe nv-profile --mb 2048',
    });
  }

  // 3. DLSS selected on non-Tensor GPU
  if (!hw.supportsDlss && upscaler === 'dlss') {
    findings.push({
      id: 'upscaler.dlss_non_nvidia',
      kind: 'H',
      severity: 'error',
      title: `DLSS is unavailable on ${hw.name}`,
      reason:
        'GPUs without Tensor Cores (including GTX 1660 Ti TU116, AMD, and Intel) cannot run DLSS. Switch Upscaler to FSR.',
      fixLabel: 'Switch to FSR',
      fix: [
        { section: 'graphics', key: 'upscaler', value: 'fsr' },
        { section: 'graphics', key: 'fg_backend', value: 'fsr' },
      ],
    });
  }

  // 4. Ray Reconstruction / Beer RR requirements
  if (rrRaw && !rr) {
    findings.push({
      id: 'rr.raw_requires_rr',
      kind: 'H',
      severity: 'error',
      title: 'Beer RR (Raw Reflections) requires Ray Reconstruction',
      reason: 'Turn on DLSS Ray Reconstruction before enabling raw reflection guides.',
      fixLabel: 'Enable RR',
      fix: [{ section: 'graphics', key: 'ray_reconstruction', value: 'on' }],
    });
  }

  if (rr && !hw.supportsRr) {
    findings.push({
      id: 'rr.unsupported_gpu',
      kind: 'R',
      severity: 'warning',
      title: 'Ray Reconstruction is not recommended on this GPU',
      reason: `${hw.name} lacks the VRAM/hardware headroom recommended for DLSS Ray Reconstruction.`,
      fixLabel: 'Disable RR',
      fix: [
        { section: 'graphics', key: 'ray_reconstruction', value: 'off' },
        { section: 'graphics', key: 'rr_raw', value: 'off' },
      ],
    });
  }

  // 5. Series S native 1080p DLAA crash (+0x2219650)
  if (meta.console === 'series-s' && upscalerMode === 'native') {
    findings.push({
      id: 'series_s.native_dlaa',
      kind: 'H',
      severity: 'error',
      title: 'Series S does not support native DLAA (+0x2219650)',
      reason:
        'Booting Series S with upscaler_mode = native triggers breakpoint +0x2219650. Switch to quality/balanced or use Series X.',
      fixLabel: 'Use Quality',
      fix: [{ section: 'graphics', key: 'upscaler_mode', value: 'quality' }],
    });
  }

  // 6. Frame Generation requires an active upscaler
  if (fgActive && upscaler === 'off') {
    findings.push({
      id: 'fg.assets',
      kind: 'R',
      severity: 'error',
      title: 'Frame Generation requires DLSS, FSR, or DittoSR',
      reason:
        'Motion vector and depth hooks require a compatible upscaler active when Frame Generation is enabled (fg.assets).',
      fixLabel: 'Disable FG',
      fix: [{ section: 'graphics', key: 'fg_multiplier', value: 'off' }],
    });
  }

  // 7. Frame Warp + Frame Generation conflict (fg.warp)
  if (fgActive && latencyMode === 'frame_warp' && g.frame_warp_with_fg !== 'on') {
    findings.push({
      id: 'fg.warp',
      kind: 'H',
      severity: 'error',
      title: 'Frame Warp conflicts with Frame Generation (fg.warp)',
      reason:
        'Frame Warp cannot run alongside Streamline, XeFG, or Skodar Frame Generation unless explicitly overridden.',
      fixLabel: 'Switch to Reflex',
      fix: [{ section: 'graphics', key: 'latency_mode', value: 'reflex' }],
    });
  }

  // 8. Reflex requirement for DLSS FG (fg.reflex)
  if (
    fgActive &&
    (fgBackend === 'dlss_streamline' || fgBackend === 'dlss_ngx' || (fgBackend === 'auto' && hw.supportsDlss)) &&
    !['reflex', 'reflex_boost'].includes(latencyMode)
  ) {
    findings.push({
      id: 'fg.reflex',
      kind: 'R',
      severity: 'warning',
      title: 'DLSS Frame Generation requires NVIDIA Reflex (fg.reflex)',
      reason: 'Enable Reflex or Reflex Boost so PCL frame markers remain synchronized.',
      fixLabel: 'Enable Reflex',
      fix: [{ section: 'graphics', key: 'latency_mode', value: 'reflex' }],
    });
  }

  // 9. Hardware max multiplier check (fg.hardware)
  if (fgActive && fgNum >= 3 && (fgBackend === 'fsr' || fgBackend === 'dlss_ngx')) {
    findings.push({
      id: 'fg.hardware.backend',
      kind: 'R',
      severity: 'error',
      title: `${fgMult} Frame Generation is not supported on ${fgBackend}`,
      reason: '3x-6x multipliers require Streamline (RTX 40 with MFG Unlocker / RTX 50 native) or MVFG.',
      fixLabel: 'Set to 2x',
      fix: [{ section: 'graphics', key: 'fg_multiplier', value: '2x' }],
    });
  } else if (fgActive && fgNum > hw.maxMfgMultiplier && fgBackend !== 'mvfg') {
    findings.push({
      id: 'fg.hardware.mult',
      kind: 'R',
      severity: 'warning',
      title: `${fgMult} exceeds ${hw.name} hardware multiplier (${hw.maxMfgMultiplier}x)`,
      reason: 'On RTX 20/30 cards, automatic selection at 3x-6x falls back to MVFG unless unlocked.',
      fixLabel: 'Use MVFG',
      fix: [{ section: 'graphics', key: 'fg_backend', value: 'mvfg' }],
    });
  }

  // 10. Memory headroom check for 3x-6x FG (fg.memory)
  if (fgActive && fgNum >= 3 && hw.vramMiB <= 12288) {
    findings.push({
      id: 'fg.memory',
      kind: 'S',
      severity: 'warning',
      title: 'High FG multiplier on <= 12 GB VRAM (fg.memory)',
      reason: 'Multi-frame buffers increase VRAM pressure on 8-12 GB cards. Consider 2x or lowering texture streaming.',
      fixLabel: 'Set to 2x',
      fix: [{ section: 'graphics', key: 'fg_multiplier', value: '2x' }],
    });
  }

  // 11. VSync + 60Hz + 3x-6x FG (fg.sync)
  if (vsync && hw.refreshHz === 60 && fgNum >= 3) {
    findings.push({
      id: 'fg.sync',
      kind: 'H',
      severity: 'error',
      title: 'VSync with 3x-6x FG on a 60 Hz display (fg.sync)',
      reason: 'High frame generation ratios locked to 60 Hz push base render rate below 20 fps with severe input latency.',
      fixLabel: 'Turn off VSync',
      fix: [
        { section: 'display', key: 'vsync', value: 'off' },
        { section: 'display', key: 'sync_interval', value: '1' },
      ],
    });
  }

  // 12. Base frame rate / sync_interval (fg.base)
  if (fgActive && (hw.baseFpsEstimate < 40 || syncInterval >= 2)) {
    findings.push({
      id: 'fg.base',
      kind: 'S',
      severity: 'warning',
      title: 'Low base FPS or sync_interval >= 2 with FG (fg.base)',
      reason:
        syncInterval >= 2
          ? 'sync_interval >= 2 caps base pacing below optimal Frame Generation cadence.'
          : `Estimated base framerate (~${hw.baseFpsEstimate} fps) is below 40 fps on ${hw.name}. Lower upscaling scale or disable FG.`,
      fixLabel: syncInterval >= 2 ? 'Set sync_interval = 1' : 'Disable FG',
      fix:
        syncInterval >= 2
          ? [{ section: 'display', key: 'sync_interval', value: '1' }]
          : [{ section: 'graphics', key: 'fg_multiplier', value: 'off' }],
    });
  }

  // 13. Windows Developer Mode for FG
  if (fgActive && !hw.developerMode) {
    findings.push({
      id: 'win.dev_mode',
      kind: 'R',
      severity: 'info',
      title: 'Windows Developer Mode is off',
      reason: 'The Home health panel recommends enabling Developer Mode for optimal frame-generation swapchain hooks.',
    });
  }

  // 14. HDR capability check (hdr.persist)
  if (d.hdr === 'on' && !hw.hdrCapable) {
    findings.push({
      id: 'hdr.persist',
      kind: 'R',
      severity: 'warning',
      title: 'Display reported as SDR-only (hdr.persist)',
      reason: 'Native HDR10 (DXGI_COLOR_SPACE_RGB_FULL_G2084_NONE_P2020) requires Windows HDR enabled on an HDR-capable monitor.',
      fixLabel: 'Turn off HDR',
      fix: [{ section: 'display', key: 'hdr', value: 'off' }],
    });
  }

  return findings;
}
