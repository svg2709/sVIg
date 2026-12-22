import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Image as ImageIcon,
  RotateCcw,
  ShieldAlert,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  BuiltinPreset,
  ConflictFinding,
  ConfigDoc,
  HardwareProfile,
  ScenarioId,
  TabId,
} from '../data/types';
import { BUILTIN_PRESETS } from '../data/presets';
import {
  DEFAULT_CACHE_PATH,
  DEFAULT_GAME_PATH,
  FASTFETCH_IMAGE_PATH,
  FSR_SCALES,
  QUICK_MODES,
  SCENARIOS,
  simulateTelemetry,
  SVIG_VERSION,
  SYSTEM_SPEC,
} from '../data/systemProfile';

interface HomeViewProps {
  config: ConfigDoc;
  activePreset: BuiltinPreset['id'] | 'custom';
  hardware: HardwareProfile;
  hardwareList: HardwareProfile[];
  conflicts: ConflictFinding[];
  onSelectHardware: (hw: HardwareProfile) => void;
  onApplyPreset: (preset: BuiltinPreset) => void;
  onUpdateSetting: (section: string, key: string, value: string) => void;
  onResetToDefaults: () => void;
  onApplyFix: (fixes: Array<{ section: string; key: string; value: string }>) => void;
  onCopyText: (text: string, label: string) => void;
  onCopyLaunchCmd: () => void;
  onDownloadToml: () => void;
  onNavigate: (tab: TabId) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  config,
  activePreset,
  hardware,
  hardwareList,
  conflicts,
  onSelectHardware,
  onApplyPreset,
  onUpdateSetting,
  onResetToDefaults,
  onApplyFix,
  onCopyText,
  onCopyLaunchCmd,
  onDownloadToml,
  onNavigate,
}) => {
  const [scenario, setScenario] = useState<ScenarioId>('city');
  const [showFastfetch, setShowFastfetch] = useState(false);

  const telemetry = useMemo(() => simulateTelemetry(config, scenario), [config, scenario]);

  const consoleProfile = config.meta?.console ?? 'series-s';
  const exeName = hardware.cpuArch === 'zen5' ? 'bin\\larp-znver5.exe' : 'bin\\larp.exe';
  const streamBudget = config.graphics?.stream_budget ?? '3200';
  const activeFsrScale = config.graphics?.upscaler_mode ?? 'quality';
  const launchCmd = `${exeName} run "${DEFAULT_GAME_PATH}" --execute --console ${consoleProfile} --stream-budget ${streamBudget}`;

  const errorCount = conflicts.filter((c) => c.severity === 'error').length;

  const vramBarColor =
    telemetry.vramStatus === 'over'
      ? 'bg-[#FF4D5E]'
      : telemetry.vramStatus === 'tight'
      ? 'bg-[#FFC24B]'
      : 'pink-gradient';

  const ramBarColor =
    telemetry.ramStatus === 'over'
      ? 'bg-[#FF4D5E]'
      : telemetry.ramStatus === 'tight'
      ? 'bg-[#FFC24B]'
      : 'bg-[#FF7F8E]';

  return (
    <div className="space-y-6">
      {/* Locked-in Y540 Hero Cockpit */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-[#2E2840] bg-[#15121F] p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F7F2EE]">
                Legion Y540 Cockpit
              </h1>
              <span className="text-xs font-mono text-[#FF9BC4]">
                v{SVIG_VERSION} · {SYSTEM_SPEC.os}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#BDB4C8] leading-relaxed">
              {SYSTEM_SPEC.gpu} · {SYSTEM_SPEC.cpu} ({SYSTEM_SPEC.undervolt} undervolt) ·{' '}
              {SYSTEM_SPEC.display} · KBM primary
            </p>
          </div>

          {/* 3-Mode Quick Switcher */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-medium text-[#BDB4C8]">
                Quick mode switcher (6 GB VRAM safe)
              </span>
              <button
                type="button"
                onClick={onResetToDefaults}
                className="inline-flex items-center gap-1 text-xs text-[#FF9BC4] hover:text-[#FF5FA2] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to My Defaults
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {QUICK_MODES.map((mode) => {
                const preset = BUILTIN_PRESETS.find((p) => p.id === mode.presetId)!;
                const isActive = activePreset === mode.presetId;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className={`text-left rounded-xl border px-3.5 py-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#FF5FA2] bg-[#FF5FA2]/15'
                        : 'border-[#2E2840] bg-[#0D0B14] hover:border-[#4A4160]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F7F2EE]">{mode.label}</span>
                      {isActive && (
                        <span className="text-[11px] font-medium text-[#FF9BC4]">Active</span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-[#958CA3]">{mode.sublabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline On-the-Go FSR Scale Switcher */}
          <div className="pt-4 border-t border-[#2E2840] space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-xs font-medium text-[#BDB4C8]">
                On-the-go FSR upscaling scale
              </div>
              <div className="text-[11px] text-[#958CA3]">
                Live override · updates simulator & lmb.toml
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {FSR_SCALES.map((scale) => {
                const active = activeFsrScale === scale.id;
                return (
                  <button
                    key={scale.id}
                    type="button"
                    onClick={() => onUpdateSetting('graphics', 'upscaler_mode', scale.id)}
                    className={`px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'pink-gradient text-[#14090C]'
                        : 'border border-[#2E2840] bg-[#0D0B14] text-[#BDB4C8] hover:text-[#F7F2EE]'
                    }`}
                  >
                    {scale.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Card: Preflight Snapshot & Hardware Actions */}
        <div className="lg:col-span-4 rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#F7F2EE]">Rig Summary</h2>
              <button
                type="button"
                onClick={() => setShowFastfetch(true)}
                className="inline-flex items-center gap-1 text-xs text-[#FF9BC4] hover:underline cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Fastfetch
              </button>
            </div>
            <dl className="mt-3 divide-y divide-[#2E2840] text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#958CA3]">Preset</dt>
                <dd className="font-medium text-[#F7F2EE]">
                  {activePreset === 'custom'
                    ? 'Custom'
                    : BUILTIN_PRESETS.find((p) => p.id === activePreset)?.label}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#958CA3]">Display / HDR</dt>
                <dd className="font-mono text-[#F7F2EE] tabular-nums">
                  {config.display?.resolution ?? '1920x1080'} ·{' '}
                  {config.display?.hdr === 'on' ? 'HDR10' : 'SDR'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#958CA3]">Upscaler / FG</dt>
                <dd className="font-mono text-[#F7F2EE]">
                  {config.graphics?.upscaler ?? 'fsr'} ({activeFsrScale}) ·{' '}
                  {config.graphics?.fg_multiplier ?? '2x'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#958CA3]">Add-ons</dt>
                <dd className="font-mono text-[#FF9BC4]">
                  {config.addons?.ultimate_edition === 'on' ? 'Ultimate' : 'Base'} ·{' '}
                  {config.addons?.vice_city_pack === 'on' ? 'VC Pack' : 'No VC'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#958CA3]">Swap / Cache</dt>
                <dd className="font-mono text-[#FFC24B] tabular-nums">
                  {SYSTEM_SPEC.swapTotalGiB.toFixed(2)} GiB · {DEFAULT_CACHE_PATH}
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-3 border-t border-[#2E2840] space-y-2.5">
            <div>
              <label htmlFor="hardware-profile" className="block text-[11px] text-[#958CA3] mb-1">
                Preflight hardware profile
              </label>
              <select
                id="hardware-profile"
                value={hardware.id}
                onChange={(e) => {
                  const found = hardwareList.find((h) => h.id === e.target.value);
                  if (found) onSelectHardware(found);
                }}
                className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#0D0B14] px-2.5 text-xs text-[#F7F2EE] focus:border-[#FF5FA2] focus:outline-none cursor-pointer"
              >
                {hardwareList.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#958CA3]">
                {errorCount > 0
                  ? `${errorCount} blocking · ${conflicts.length} total`
                  : conflicts.length > 0
                  ? `${conflicts.length} non-blocking`
                  : 'All clear'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="text-[#FF9BC4] hover:underline cursor-pointer"
              >
                Open Settings
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Scenario Simulator + Live VRAM/RAM/CPU/FPS Meters */}
      <section className="rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#F7F2EE]">
              Interactive Load Simulator
            </h2>
            <p className="text-xs text-[#958CA3]">
              Simulated estimates for GTX 1660 Ti Mobile (5.83 GiB usable), 15.88 GiB RAM, and i5-9300H (4C/8T).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Simulation scenarios">
            {SCENARIOS.map((s) => {
              const active = scenario === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScenario(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'pink-gradient text-[#14090C]'
                      : 'border border-[#2E2840] bg-[#0D0B14] text-[#BDB4C8] hover:text-[#F7F2EE]'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* VRAM Meter */}
          <div className="rounded-xl border border-[#2E2840] bg-[#0D0B14] p-4 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#958CA3]">VRAM (6 GB TU116)</span>
              <span className="text-xs font-mono text-[#FF9BC4] tabular-nums">
                cap {telemetry.vramCapMiB} MB
              </span>
            </div>
            <div className="text-xl font-semibold text-[#F7F2EE] tabular-nums">
              {(telemetry.vramUsedMiB / 1024).toFixed(2)} <span className="text-xs font-normal text-[#958CA3]">/ {SYSTEM_SPEC.vramTotalGiB} GiB</span>
            </div>
            <div className="h-2 rounded-full bg-[#1D1929] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${vramBarColor}`}
                style={{ width: `${telemetry.vramPctOfTotal}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-1 pt-0.5">
              {([
                ['85', '5120', '85%'],
                ['90', '5376', '90%'],
                ['95', '5632', '95%'],
              ] as const).map(([pct, mb, label]) => {
                const active = (config.graphics?.vram_limit ?? '90') === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    aria-label={`Set VRAM cap to ${label} (${mb} MB)`}
                    onClick={() =>
                      onApplyFix([
                        { section: 'graphics', key: 'vram_limit', value: pct },
                        { section: 'graphics', key: 'card_budget', value: mb },
                      ])
                    }
                    className={`flex-1 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF5FA2]/20 text-[#FF9BC4] border border-[#FF5FA2]/50'
                        : 'text-[#958CA3] hover:text-[#F7F2EE] border border-[#2E2840]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* System RAM Meter */}
          <div className="rounded-xl border border-[#2E2840] bg-[#0D0B14] p-4 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#958CA3]">System RAM</span>
              <span className="text-xs font-mono text-[#958CA3] tabular-nums">
                {telemetry.ramPct}%
              </span>
            </div>
            <div className="text-xl font-semibold text-[#F7F2EE] tabular-nums">
              {telemetry.ramUsedGiB.toFixed(1)} <span className="text-xs font-normal text-[#958CA3]">/ {SYSTEM_SPEC.ramTotalGiB} GiB</span>
            </div>
            <div className="h-2 rounded-full bg-[#1D1929] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${ramBarColor}`}
                style={{ width: `${telemetry.ramPct}%` }}
              />
            </div>
          </div>

          {/* CPU Meter */}
          <div className="rounded-xl border border-[#2E2840] bg-[#0D0B14] p-4 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#958CA3]">CPU (i5-9300H 4C/8T)</span>
              <span className="text-xs font-mono text-[#FFC24B] tabular-nums">
                {SYSTEM_SPEC.undervolt}
              </span>
            </div>
            <div className="text-xl font-semibold text-[#F7F2EE] tabular-nums">
              {telemetry.cpuPct}% <span className="text-xs font-normal text-[#958CA3]">load</span>
            </div>
            <div className="h-2 rounded-full bg-[#1D1929] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  telemetry.cpuPct >= 90 ? 'bg-[#FFC24B]' : 'bg-[#6CB8FF]'
                }`}
                style={{ width: `${telemetry.cpuPct}%` }}
              />
            </div>
          </div>

          {/* Estimated FPS Meter */}
          <div className="rounded-xl border border-[#2E2840] bg-[#0D0B14] p-4 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#958CA3]">Estimated FPS</span>
              <span className="text-xs font-mono text-[#FF9BC4]">
                {telemetry.fgMultiplier > 1 ? `FSR ${telemetry.fgMultiplier}x FG` : 'Native'}
              </span>
            </div>
            <div className="text-xl font-semibold text-[#F7F2EE] tabular-nums">
              {telemetry.isPrewarming ? (
                <span className="text-base text-[#FFC24B]">Compiling…</span>
              ) : (
                <>
                  {telemetry.outputFps}{' '}
                  <span className="text-xs font-normal text-[#958CA3]">
                    FPS ({telemetry.baseFps} base)
                  </span>
                </>
              )}
            </div>
            <div className="text-[11px] text-[#958CA3]">
              {SCENARIOS.find((s) => s.id === scenario)?.description}
            </div>
          </div>
        </div>

        {/* -144 mV Undervolt Reminder */}
        <div
          className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition-colors ${
            telemetry.undervoltRisk === 'high'
              ? 'border-[#FFC24B] bg-[#FFC24B]/15 text-[#FFC24B]'
              : 'border-[#2E2840] bg-[#0D0B14] text-[#BDB4C8]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Zap
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                telemetry.undervoltRisk === 'high' ? 'text-[#FFC24B]' : 'text-[#FF5FA2]'
              }`}
            />
            <span>
              <strong className="text-[#F7F2EE]">-144 mV Undervolt Reminder:</strong>{' '}
              {telemetry.undervoltRisk === 'high'
                ? 'Full shader prewarming pegs all 8 threads of the i5-9300H. If you see WHEA errors or instant reboots, temporarily relax ThrottleStop/XTU to -125 mV during first-run prewarm.'
                : 'Watch stability during full shader prewarming — relax -144 mV slightly (e.g. -125 mV) only if first-run compile triggers a WHEA/freeze.'}
            </span>
          </div>
          {config.graphics?.prewarm_tier === 'full' && (
            <button
              type="button"
              onClick={() => onUpdateSetting('graphics', 'prewarm_tier', 'essential')}
              className="px-2.5 py-1 rounded-md border border-[#4A4160] bg-[#1D1929] hover:bg-[#262136] text-[#F7F2EE] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Switch to essential
            </button>
          )}
        </div>
      </section>

      {/* Windows Launch Command Preview */}
      <section className="rounded-xl border border-[#2E2840] bg-[#15121F] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-[#958CA3]">
            Windows launch plan ({SYSTEM_SPEC.disks[1].drive} game · {SYSTEM_SPEC.disks[2].drive} cache)
          </div>
          <code className="mt-1 block text-xs sm:text-sm font-mono text-[#F7F2EE] truncate">
            {launchCmd}
          </code>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopyLaunchCmd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#4A4160] bg-[#1D1929] hover:bg-[#262136] text-xs font-medium text-[#F7F2EE] whitespace-nowrap cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy command
          </button>
          <button
            type="button"
            onClick={onDownloadToml}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg pink-gradient text-[#14090C] text-xs font-semibold hover:opacity-95 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            lmb.toml
          </button>
        </div>
      </section>

      {/* Non-blocking Advisories & Conflict Solver */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-base font-semibold text-[#F7F2EE]">
            Advisories & Conflict Solver
          </h2>
          <span className="text-xs font-mono text-[#958CA3] tabular-nums">
            {conflicts.length} item{conflicts.length === 1 ? '' : 's'} · non-blocking
          </span>
        </div>

        {conflicts.length === 0 ? (
          <div className="rounded-xl border border-[#2E2840] bg-[#15121F] p-5 flex items-center gap-3 text-sm text-[#3DDC97]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>All settings pass preflight checks for {hardware.name}.</span>
          </div>
        ) : (
          <div className="rounded-xl border border-[#2E2840] bg-[#15121F] divide-y divide-[#2E2840]">
            {conflicts.map((item) => {
              const Icon =
                item.severity === 'error'
                  ? ShieldAlert
                  : item.severity === 'warning'
                  ? AlertTriangle
                  : Wrench;
              const tone =
                item.severity === 'error'
                  ? 'text-[#FF7A86]'
                  : item.severity === 'warning'
                  ? 'text-[#FFC24B]'
                  : 'text-[#FF9BC4]';
              return (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${tone}`} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <span className={`text-sm font-medium ${tone}`}>{item.title}</span>
                        <span className="text-xs font-mono text-[#958CA3]">{item.id}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#BDB4C8] leading-relaxed">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.copyCmd && (
                      <button
                        type="button"
                        onClick={() => onCopyText(item.copyCmd!, item.copyLabel ?? 'command')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#4A4160] bg-[#1D1929] hover:bg-[#262136] text-xs font-medium text-[#F7F2EE] whitespace-nowrap cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        {item.copyLabel ?? 'Copy'}
                      </button>
                    )}
                    {item.fix && item.fixLabel && (
                      <button
                        type="button"
                        onClick={() => onApplyFix(item.fix!)}
                        className="px-3 py-1.5 rounded-lg border border-[#FF5FA2]/60 bg-[#FF5FA2]/15 hover:bg-[#FF5FA2]/25 text-xs font-medium text-[#F7F2EE] whitespace-nowrap cursor-pointer"
                      >
                        {item.fixLabel}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Fastfetch Screenshot Modal */}
      {showFastfetch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fastfetch hardware snapshot"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setShowFastfetch(false)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl border border-[#4A4160] bg-[#15121F] p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-[#F7F2EE]">
                {SYSTEM_SPEC.user} · Fastfetch Snapshot
              </div>
              <button
                type="button"
                aria-label="Close Fastfetch preview"
                onClick={() => setShowFastfetch(false)}
                className="p-1.5 rounded-lg hover:bg-[#262136] text-[#BDB4C8] hover:text-[#F7F2EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={FASTFETCH_IMAGE_PATH}
              alt="Lenovo Legion Y540-15IRH KernelOS 11 23H2 Fastfetch hardware specs"
              className="w-full rounded-xl border border-[#2E2840]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono text-[#BDB4C8]">
              {SYSTEM_SPEC.disks.map((disk) => (
                <div key={disk.drive} className="rounded-lg border border-[#2E2840] bg-[#0D0B14] px-3 py-2">
                  <div className="text-[#F7F2EE]">{disk.drive} — {disk.role}</div>
                  <div className="text-[#958CA3] tabular-nums">{disk.freeGiB} GiB free / {disk.totalGiB} GiB</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
