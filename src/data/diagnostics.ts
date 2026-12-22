import { CrashOffsetEntry, ExitCodeEntry } from './types';

export const EXIT_CODES: ExitCodeEntry[] = [
  {
    decimal: '-2005270523',
    hex: '0x887A0005',
    symbol: 'DXGI_ERROR_DEVICE_REMOVED',
    summary: 'GPU driver reset or device removal occurred during rendering or pipeline load.',
    causes: [
      'NVIDIA default 512 MiB shader heap overflowing after ~2,200+ RT/compute pipelines load.',
      'VRAM exhaustion on 8-12 GB cards running Series X heaps.',
      'Unstable GPU clock, driver bug, or incompatible byte-view / replacement shader path.',
    ],
    fixes: [
      'NVIDIA: Run larp.exe nv-profile --mb 2048 (or 1024 on 8 GB cards) as Administrator.',
      'Enable Resizable BAR in BIOS and Hardware-Accelerated GPU Scheduling (HAGS) in Windows.',
      'Bisect with LARP_D3D12_DRED=1, LARP_BYTE_VIEWS=0, LARP_SHADER_REPLACE=0, or LARP_AGILITY=0.',
      'AMD / Low VRAM: Switch to the Series S preset, lower stream_budget, and clear cache-v06\\.',
    ],
  },
  {
    decimal: '-2005270522',
    hex: '0x887A0006',
    symbol: 'DXGI_ERROR_DEVICE_HUNG',
    summary: 'The GPU failed to respond to a submitted command list within the Windows TDR window.',
    causes: [
      'Long-running shader execution, RT structure build hang, or VRAM thrashing.',
      'NVIDIA shader heap exhaustion or bad driver pipeline compilation.',
    ],
    fixes: [
      'Run with LARP_D3D12_DRED=1 to capture the exact command list breadcrumb and faulting GPU VA.',
      'Bundle play.log via larp.exe zip-logs before reporting.',
      'Check NVIDIA shader heap size via larp.exe nv-profile.',
    ],
  },
  {
    decimal: '-1073741819',
    hex: '0xC0000005',
    symbol: 'STATUS_ACCESS_VIOLATION',
    summary: 'Process hit an unhandled memory access violation.',
    causes: [
      'On AMD RX 9060/9070 drivers, amdxc64.dll null-pointer crash compiling glass prepass cad3ecfdcdcf2a7d.',
      'Corrupted pipeline cache or incompatible third-party DLL/ASI mod.',
    ],
    fixes: [
      'Update Radeon driver and clear cache-v06\\.',
      'Keep LARP_AMD_GLASS_PREPASS=0 (default) or skip faulting hash via LARP_LEAVE_OUT=<hash>.',
      'Test launching with LARP_NO_MODS=1 to rule out mods.',
    ],
  },
  {
    decimal: '-1073740791',
    hex: '0xC0000409',
    symbol: 'STATUS_STACK_BUFFER_OVERRUN (Abort)',
    summary: 'Intentional runtime abort, most commonly "WaterTarget: no host copy of the texture; stopping".',
    causes: [
      'Windows routed larp.exe to an integrated GPU instead of the dedicated GPU.',
      'Insufficient Windows commit limit / pagefile size.',
      'Tight VRAM on 6-8 GB cards running Series X.',
    ],
    fixes: [
      'Windows Settings -> System -> Display -> Graphics: force larp.exe to High Performance GPU.',
      'Set Windows pagefile to System Managed or >= 2x physical RAM on an SSD.',
      'Switch to Series S and set stream_budget = 2500.',
    ],
  },
  {
    decimal: '-2147483645',
    hex: '0x80000003',
    symbol: 'STATUS_BREAKPOINT',
    summary: 'Title hit an assertion breakpoint (int3). Match the +0x... offset from crashes.log below.',
    causes: [
      'Missing or truncated title archive files.',
      'Unsupported custom resolution or Series S native 1080p DLAA.',
      '30-second main-loop hang watchdog timeout.',
    ],
    fixes: [
      'Open data\\<title_id>\\crashes.log and look up the exact +0x offset in the table below.',
    ],
  },
  {
    decimal: '0xBAD00001',
    hex: '0xBAD00001',
    symbol: 'NVSDK_NGX_Result_FAIL_FeatureNotFound',
    summary: 'NGX / Streamline initialization failed because required DLL files were missing.',
    causes: [
      'External MFG Unlocker DLL loaded without matching Streamline files.',
      'Missing nvngx_dlss.dll / nvngx_dlssg.dll inside bin\\dlss.',
    ],
    fixes: [
      'Verify sl.interposer.dll and NGX DLLs exist in bin\\dlss or bin\\streamline.',
      'Set LARP_MFG_UNLOCKER=0 to disable external unlocker probing.',
    ],
  },
  {
    decimal: '0xBAD00004',
    hex: '0xBAD00004',
    symbol: 'NVSDK_NGX_Result_FAIL_OutOfDate / Invalid',
    summary: 'DLSS SuperSampling creation failed under incompatible NGX detours.',
    causes: [
      'External MFG Unlocker detours interfering with DLSS SuperSampling on RTX 20/30 cards.',
    ],
    fixes: [
      'Remove external winmm.dll / MFGUnlocker.dll on RTX 20/30 or use MVFG / built-in Auto mode.',
    ],
  },
];

export const CRASH_OFFSETS: CrashOffsetEntry[] = [
  {
    offset: '+0x3e42541',
    title: 'Missing title texture database',
    phase: 'Few seconds after title screen',
    registers: 'rcx = 0x1f31873945e, rsi = 0xf98c39ca2f0cd62a, rdi = 0x29db39a8e9fc1f17',
    cause: 'A required texture database file is missing or incomplete inside your unpacked title folder.',
    fix: 'Verify unpacked title directory integrity and confirm game-dir.txt points to the root containing MicrosoftGame.config.',
  },
  {
    offset: '+0x247af2d',
    title: 'UI render-target pool check',
    phase: 'System Init, Frame 0',
    cause: 'Output resolution triggered the UI render-target pool assertion on an older build or unsupported custom dimension (e.g., 16:10).',
    fix: 'Use 2560x1440, 1920x1080, 1664x936, 1280x720, or supported 21:9/32:9 ultrawide (3440x1440, 3840x1600, 5120x1440, 5120x2160).',
  },
  {
    offset: '+0x2219650',
    title: 'Series S native DLAA unsupported',
    phase: 'Boot screens (Series S)',
    registers: 'rdx = rdi = 0x882000, r8 = rsi = 0x10000',
    cause: 'Series S mode does not support native 1920x1080 DLAA (upscaler_mode = native).',
    fix: 'Set upscaler_mode = quality or performance, or switch to the Series X console profile.',
  },
  {
    offset: '+0x2237178',
    title: 'Archive mount failure',
    phase: 'Within 1 second (Frame 0)',
    cause: 'Required title archives are missing, renamed, corrupted, or separated from the title executable.',
    fix: 'Keep the executable alongside MicrosoftGame.config and all archive files.',
  },
  {
    offset: '+0x1ce6e13',
    title: 'Truncated or zero-filled archives',
    phase: 'Boot / 1-4 min loading screen',
    cause: 'Interrupted copy or extraction left zero-filled blocks in title archives even if sizes look right.',
    fix: 'Re-verify file checksums and re-copy damaged archives from your backup.',
  },
  {
    offset: '+0x4dcbc9d',
    title: 'Spatial audio setup failure',
    phase: '~15 s after launch (Frame 82)',
    registers: 'rax = 0x17fb0, rbx = 0x50, rsi = r8 = 0x6c0',
    cause: 'Windows ISpatialAudioClient failed on default playback device, triggering a missing-unlock bug in the title.',
    fix: 'Toggle Windows Sonic for Headphones on then off once in Sound Settings to initialize spatial sound.',
  },
  {
    offset: '+0x23cf683',
    title: '30-second hang watchdog fired',
    phase: 'After 30 s stall (+ up to 120 s grace)',
    cause: 'Main loop stalled during heavy shader compilation, disk I/O, or driver VRAM paging.',
    fix: 'Relaunch to reuse compiled blobs in cache-v06\\. If VRAM exceeded target, lower texture/RT quality.',
  },
  {
    offset: '+0x4da6315',
    title: 'Streamed resource map out-of-bounds',
    phase: 'During world streaming (1.0.2.1)',
    cause: 'A streamed resource held a pointer outside every chunk of its map (often damaged archives or decoded cache).',
    fix: 'Verify game archives. If it persists, delete cache-v06\\dstorage\\ so DirectStorage decodes rebuild.',
  },
];
