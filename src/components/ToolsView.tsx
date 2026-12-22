import React, { useMemo, useState } from 'react';
import { Copy, Download, Search, Upload } from 'lucide-react';
import { ConfigDoc, EnvVarEntry } from '../data/types';
import {
  exportEnvIni,
  exportLmbToml,
  exportPortablePresetToml,
  importPresetToml,
  ImportResult,
} from '../data/presets';
import { ENV_VARS } from '../data/envVars';
import { CRASH_OFFSETS, EXIT_CODES } from '../data/diagnostics';

import { buildKernelOsChecklistScript, buildLaunchCmdScript } from '../data/systemProfile';

interface ToolsViewProps {
  config: ConfigDoc;
  onImportPatch: (patch: ConfigDoc, name: string) => void;
  onNotify: (msg: string) => void;
}

type ToolSub = 'config' | 'env' | 'diagnostics';
type ExportMode = 'lmb' | 'portable' | 'env' | 'launch_cmd' | 'kernelos_cmd';

const ENV_CATEGORIES: Array<'All' | EnvVarEntry['category']> = [
  'All',
  'Input & DualSense',
  'Display, HDR & Upscaling',
  'Mods & Performance',
  'Diagnostics & Debug',
  'v0.6.0 Runtime Defaults',
];

export const ToolsView: React.FC<ToolsViewProps> = ({
  config,
  onImportPatch,
  onNotify,
}) => {
  const [sub, setSub] = useState<ToolSub>('config');
  const [exportMode, setExportMode] = useState<ExportMode>('lmb');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [presetName, setPresetName] = useState('Legion Y540 Custom');
  const [importText, setImportText] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const [envQuery, setEnvQuery] = useState('');
  const [envCat, setEnvCat] = useState<'All' | EnvVarEntry['category']>('All');

  const [diagQuery, setDiagQuery] = useState('');
  const [nvHeapMb, setNvHeapMb] = useState<'1024' | '2048'>('2048');

  const exportedOutput = useMemo(() => {
    if (exportMode === 'env') return exportEnvIni(config);
    if (exportMode === 'portable') return exportPortablePresetToml(config, presetName);
    if (exportMode === 'launch_cmd') return buildLaunchCmdScript(config);
    if (exportMode === 'kernelos_cmd') return buildKernelOsChecklistScript();
    return exportLmbToml(config, onlyChanged);
  }, [config, exportMode, onlyChanged, presetName]);

  const exportedFilename =
    exportMode === 'env'
      ? 'env.ini'
      : exportMode === 'launch_cmd'
      ? 'launch-svig-y540.cmd'
      : exportMode === 'kernelos_cmd'
      ? 'kernelos-y540-preflight.cmd'
      : exportMode === 'portable'
      ? `${presetName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'preset'}.toml`
      : 'lmb.toml';

  const handleDownload = () => {
    const blob = new Blob([exportedOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportedFilename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${exportedFilename}`);
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`Copied ${label}`);
    } catch {
      onNotify('Clipboard unavailable in this context');
    }
  };

  const handleImport = () => {
    const res = importPresetToml(importText);
    setImportResult(res);
    if (!res.error) {
      onImportPatch(res.configPatch, res.name);
    }
  };

  const filteredEnv = useMemo(() => {
    const q = envQuery.trim().toLowerCase();
    return ENV_VARS.filter((v) => {
      if (envCat !== 'All' && v.category !== envCat) return false;
      if (!q) return true;
      return `${v.name} ${v.description} ${v.values} ${v.category}`.toLowerCase().includes(q);
    });
  }, [envQuery, envCat]);

  const normDiag = diagQuery.trim().toLowerCase();
  const matchedCodes = EXIT_CODES.filter(
    (c) =>
      !normDiag ||
      `${c.decimal} ${c.hex} ${c.symbol} ${c.summary} ${c.fixes.join(' ')}`
        .toLowerCase()
        .includes(normDiag)
  );
  const matchedOffsets = CRASH_OFFSETS.filter(
    (o) =>
      !normDiag ||
      `${o.offset} ${o.title} ${o.phase} ${o.cause} ${o.fix}`.toLowerCase().includes(normDiag)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F7F2EE]">Tools</h1>
        <p className="mt-1 text-sm text-[#BDB4C8]">
          Import or export configuration files, search <span className="font-mono text-[#F7F2EE]">LARP_*</span>{' '}
          variables, and decode runtime exit codes or crash offsets.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border border-[#2E2840] bg-[#15121F] w-fit">
        {[
          { id: 'config' as const, label: 'lmb.toml & Presets' },
          { id: 'env' as const, label: 'Environment Variables' },
          { id: 'diagnostics' as const, label: 'Exit Codes & Crash Decoder' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSub(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              sub === item.id
                ? 'bg-[#262136] text-[#F7F2EE]'
                : 'text-[#BDB4C8] hover:text-[#F7F2EE]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sub === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex flex-wrap rounded-lg border border-[#2E2840] bg-[#0D0B14] p-0.5">
                {[
                  { id: 'lmb' as const, label: 'lmb.toml' },
                  { id: 'portable' as const, label: 'Portable preset' },
                  { id: 'env' as const, label: 'env.ini' },
                  { id: 'launch_cmd' as const, label: 'launch.cmd' },
                  { id: 'kernelos_cmd' as const, label: 'KernelOS fix.cmd' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setExportMode(m.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      exportMode === m.id
                        ? 'bg-[#262136] text-[#F7F2EE]'
                        : 'text-[#BDB4C8] hover:text-[#F7F2EE]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(exportedOutput, exportedFilename)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#4A4160] bg-[#1D1929] hover:bg-[#262136] text-xs font-medium text-[#F7F2EE] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg sunset-gradient text-[#14090C] text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>

            {exportMode === 'lmb' && (
              <label className="mb-3 inline-flex items-center gap-2 text-xs text-[#BDB4C8] cursor-pointer w-fit">
                <input
                  type="checkbox"
                  checked={onlyChanged}
                  onChange={(e) => setOnlyChanged(e.target.checked)}
                  className="accent-[#FF7F8E]"
                />
                Export only non-default values (plus [meta] and [raw_block])
              </label>
            )}

            {exportMode === 'portable' && (
              <div className="mb-3">
                <label className="block text-xs text-[#958CA3] mb-1">Preset name</label>
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  className="h-9 w-full max-w-xs rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-sm text-[#F7F2EE] focus:border-[#5EEAF4] focus:outline-none"
                />
              </div>
            )}

            <pre className="flex-1 min-h-[340px] max-h-[520px] overflow-auto rounded-xl border border-[#2E2840] bg-[#07060B] p-4 text-xs font-mono text-[#F7F2EE] leading-relaxed">
              {exportedOutput}
            </pre>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 flex flex-col">
            <h2 className="text-base font-semibold text-[#F7F2EE]">Import Portable Preset</h2>
            <p className="mt-1 text-xs text-[#BDB4C8] leading-relaxed">
              Paste TOML preset contents. Like <span className="font-mono text-[#F7F2EE]">import_preset</span> in{' '}
              <span className="font-mono text-[#F7F2EE]">larp-settings-core</span>, local file paths,{' '}
              <span className="font-mono">card_budget</span>, and unknown keys are stripped automatically.
            </p>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={`[meta]\nname = "Balanced Test"\n\n[graphics]\nupscaler = "dlss"\nupscaler_mode = "balanced"\nfg_multiplier = "2x"`}
              className="mt-4 flex-1 min-h-[220px] rounded-xl border border-[#4A4160] bg-[#07060B] p-3 text-xs font-mono text-[#F7F2EE] placeholder:text-[#6A6377] focus:border-[#5EEAF4] focus:outline-none resize-none"
            />
            <button
              type="button"
              onClick={handleImport}
              disabled={!importText.trim()}
              className="mt-4 h-9 px-4 rounded-lg border border-[#4A4160] bg-[#1D1929] hover:bg-[#262136] disabled:opacity-50 text-xs font-medium text-[#F7F2EE] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Validate & apply preset
            </button>

            {importResult && (
              <div
                className={`mt-4 rounded-xl border p-3 text-xs ${
                  importResult.error
                    ? 'border-[#FF4D5E]/50 bg-[#FF4D5E]/10 text-[#FF7A86]'
                    : 'border-[#3DDC97]/40 bg-[#3DDC97]/10 text-[#F7F2EE]'
                }`}
              >
                {importResult.error ? (
                  <p>{importResult.error}</p>
                ) : (
                  <div className="space-y-1">
                    <p className="text-[#3DDC97] font-medium">
                      Applied &ldquo;{importResult.name}&rdquo; ({importResult.appliedCount} setting
                      {importResult.appliedCount === 1 ? '' : 's'}).
                    </p>
                    {importResult.strippedKeys.length > 0 && (
                      <p className="text-[#BDB4C8]">
                        Stripped non-portable keys:{' '}
                        <span className="font-mono">{importResult.strippedKeys.join(', ')}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {sub === 'env' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {ENV_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEnvCat(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    envCat === cat
                      ? 'border-[#4A4160] bg-[#262136] text-[#F7F2EE]'
                      : 'border-[#2E2840] bg-[#15121F] text-[#BDB4C8] hover:text-[#F7F2EE]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64 shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#958CA3]" />
              <input
                type="search"
                value={envQuery}
                onChange={(e) => setEnvQuery(e.target.value)}
                placeholder="Search LARP_*..."
                className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#15121F] pl-9 pr-3 text-sm text-[#F7F2EE] placeholder:text-[#958CA3] focus:border-[#5EEAF4] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#2E2840] text-xs font-medium text-[#958CA3]">
                  <th className="py-3 px-4">Variable</th>
                  <th className="py-3 px-4">Values</th>
                  <th className="py-3 px-4">Default</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E2840] text-xs">
                {filteredEnv.map((entry) => (
                  <tr key={entry.name} className="hover:bg-[#1D1929]/55 transition-colors">
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleCopy(`${entry.name}=`, entry.name)}
                        title="Click to copy"
                        className="font-mono text-[#4FE3F0] hover:underline cursor-pointer"
                      >
                        {entry.name}
                      </button>
                      <div className="mt-0.5 text-[#958CA3]">{entry.category}</div>
                    </td>
                    <td className="py-3 px-4 align-top font-mono text-[#BDB4C8]">
                      {entry.values}
                    </td>
                    <td className="py-3 px-4 align-top font-mono text-[#F7F2EE]">
                      {entry.defaultValue}
                    </td>
                    <td className="py-3 px-4 align-top text-[#BDB4C8] leading-relaxed">
                      {entry.description}
                    </td>
                  </tr>
                ))}
                {filteredEnv.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#958CA3]">
                      No environment variables match &ldquo;{envQuery}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sub === 'diagnostics' && (
        <div className="space-y-6">
          {/* Quick CLI Helper */}
          <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="text-sm font-semibold text-[#F7F2EE]">CLI Maintenance Commands</h2>
              <div className="inline-flex items-center gap-2 text-xs text-[#958CA3]">
                <span>NVIDIA shader heap target:</span>
                {(['1024', '2048'] as const).map((mb) => (
                  <button
                    key={mb}
                    type="button"
                    onClick={() => setNvHeapMb(mb)}
                    className={`px-2.5 py-1 rounded border cursor-pointer tabular-nums ${
                      nvHeapMb === mb
                        ? 'border-[#4A4160] bg-[#262136] text-[#F7F2EE]'
                        : 'border-[#2E2840] text-[#BDB4C8]'
                    }`}
                  >
                    {mb} MiB
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  label: 'Set NVIDIA Shader Heap (Admin)',
                  cmd: `bin\\larp.exe nv-profile --mb ${nvHeapMb}`,
                },
                { label: 'Bundle Sanitized Logs', cmd: 'bin\\larp.exe zip-logs' },
                { label: 'Inspect Resolved Paths', cmd: 'bin\\larp.exe config' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#2E2840] bg-[#0D0B14] p-3 flex flex-col justify-between gap-2"
                >
                  <div className="text-xs text-[#958CA3]">{item.label}</div>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-mono text-[#F7F2EE] truncate">{item.cmd}</code>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.cmd, item.label)}
                      className="p-1.5 rounded hover:bg-[#262136] text-[#BDB4C8] hover:text-[#F7F2EE] cursor-pointer shrink-0"
                      aria-label={`Copy ${item.label}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#958CA3]" />
            <input
              type="search"
              value={diagQuery}
              onChange={(e) => setDiagQuery(e.target.value)}
              placeholder="Paste exit code (0x887A0005, -2147483645) or +0x offset..."
              className="h-10 w-full rounded-lg border border-[#4A4160] bg-[#15121F] pl-9 pr-3 text-sm text-[#F7F2EE] placeholder:text-[#958CA3] focus:border-[#5EEAF4] focus:outline-none"
            />
          </div>

          <section>
            <h2 className="text-base font-semibold text-[#F7F2EE] mb-3">Exit Codes & HRESULTs</h2>
            <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] divide-y divide-[#2E2840]">
              {matchedCodes.map((entry) => (
                <div key={entry.hex} className="p-5 space-y-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-sm font-semibold text-[#FF7A86] tabular-nums">
                      {entry.hex}
                    </span>
                    <span className="font-mono text-xs text-[#958CA3] tabular-nums">
                      ({entry.decimal})
                    </span>
                    <span className="font-mono text-xs text-[#F7F2EE]">{entry.symbol}</span>
                  </div>
                  <p className="text-sm text-[#BDB4C8]">{entry.summary}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
                    <div>
                      <div className="text-[#958CA3] font-medium mb-1">Common causes</div>
                      <ul className="list-disc list-inside space-y-1 text-[#BDB4C8]">
                        {entry.causes.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-[#958CA3] font-medium mb-1">Recommended fixes</div>
                      <ul className="list-disc list-inside space-y-1 text-[#F7F2EE]">
                        {entry.fixes.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
              {matchedCodes.length === 0 && (
                <div className="p-6 text-center text-sm text-[#958CA3]">
                  No exit codes match &ldquo;{diagQuery}&rdquo;.
                </div>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#F7F2EE] mb-3">
              Breakpoint Crash Offsets (0x80000003)
            </h2>
            <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] divide-y divide-[#2E2840]">
              {matchedOffsets.map((entry) => (
                <div key={entry.offset} className="p-4 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="font-mono text-sm font-semibold text-[#FFA27A]">
                      {entry.offset}
                    </span>
                    <span className="text-sm font-medium text-[#F7F2EE]">{entry.title}</span>
                    <span className="text-xs text-[#958CA3]">· {entry.phase}</span>
                  </div>
                  {entry.registers && (
                    <div className="text-xs font-mono text-[#958CA3]">{entry.registers}</div>
                  )}
                  <p className="text-xs text-[#BDB4C8] leading-relaxed">{entry.cause}</p>
                  <p className="text-xs text-[#3DDC97] leading-relaxed">Fix: {entry.fix}</p>
                </div>
              ))}
              {matchedOffsets.length === 0 && (
                <div className="p-6 text-center text-sm text-[#958CA3]">
                  No crash offsets match &ldquo;{diagQuery}&rdquo;.
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
