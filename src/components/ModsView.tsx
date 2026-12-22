import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ViseModEntry } from '../data/types';
import { evaluateModGuardrails, VISE_CONTRACT } from '../data/viseMods';

interface ModsViewProps {
  mods: ViseModEntry[];
  noModsKillSwitch: boolean;
  kbmEnabled: boolean;
  onToggleNoMods: (val: boolean) => void;
  onToggleMod: (id: string) => void;
  onMoveMod: (id: string, dir: -1 | 1) => void;
  onAddMod: (entry: Omit<ViseModEntry, 'id'>) => void;
  onRemoveMod: (id: string) => void;
  onNotify: (msg: string) => void;
}

export const ModsView: React.FC<ModsViewProps> = ({
  mods,
  noModsKillSwitch,
  kbmEnabled,
  onToggleNoMods,
  onToggleMod,
  onMoveMod,
  onAddMod,
  onRemoveMod,
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [version, setVersion] = useState('1.0.0');
  const [kind, setKind] = useState<ViseModEntry['kind']>('luau');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const guardrails = useMemo(
    () => evaluateModGuardrails(mods, noModsKillSwitch, kbmEnabled),
    [mods, noModsKillSwitch, kbmEnabled]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Mod name is required.');
      return;
    }
    setFormError('');
    const lower = name.toLowerCase();
    const riskTag: ViseModEntry['riskTag'] =
      lower.includes('dlss') || lower.includes('rtx') || lower.includes('mfg')
        ? 'rtx-only'
        : lower.includes('mnk')
        ? 'mnk-conflict'
        : kind === 'dll-proxy'
        ? 'proxy-dll'
        : undefined;

    onAddMod({
      name: name.trim(),
      author: author.trim() || 'local',
      version: version.trim() || '1.0.0',
      kind,
      enabled: true,
      notes: notes.trim() || 'Added manually to local load order.',
      riskTag,
    });
    setName('');
    setAuthor('');
    setVersion('1.0.0');
    setNotes('');
    onNotify(`Added "${name.trim()}" to VISE load order`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F7F2EE]">
            VISE Mod Manager
          </h1>
          <p className="mt-1 text-sm text-[#BDB4C8] max-w-2xl">
            Manages load order, preserved user configs, and GTX 1660 Ti / KBM guardrails matching{' '}
            <span className="font-mono text-[#F7F2EE]">launcher/apps/larp-launcher/src/mods/vise.rs</span>.
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 rounded-xl border border-[#4A4160] bg-[#15121F] px-3.5 py-2 text-xs text-[#F7F2EE] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={noModsKillSwitch}
            onChange={(e) => onToggleNoMods(e.target.checked)}
            className="accent-[#FF5FA2]"
          />
          <span className="font-mono">LARP_NO_MODS=1</span>
          <span className="text-[#958CA3]">(safe bypass)</span>
        </label>
      </div>

      {/* Guardrails Banner */}
      {guardrails.length > 0 ? (
        <div className="rounded-xl border border-[#FFC24B]/40 bg-[#FFC24B]/10 p-4 space-y-1.5">
          {guardrails.map((msg) => (
            <div key={msg} className="flex items-start gap-2.5 text-xs text-[#FFC24B]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{msg}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[#3DDC97]/35 bg-[#3DDC97]/10 px-4 py-3 flex items-center gap-2.5 text-xs text-[#3DDC97]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            All active mods pass proxy-DLL, TU116 (no Tensor/RT), and native KBM guardrails.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Load Order List */}
        <section className="lg:col-span-8 rounded-2xl border border-[#2E2840] bg-[#15121F] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#2E2840] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F7F2EE]">
              Load Order ({mods.filter((m) => m.enabled).length}/{mods.length} enabled)
            </h2>
            <span className="text-xs font-mono text-[#958CA3]">
              xinput1_4.dll backup · SHA256SUMS.txt
            </span>
          </div>

          <div className="divide-y divide-[#2E2840]">
            {mods.map((mod, idx) => (
              <div
                key={mod.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  mod.enabled && !noModsKillSwitch ? 'bg-[#15121F]' : 'bg-[#0D0B14]/60 opacity-80'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Enable ${mod.name}`}
                    checked={mod.enabled}
                    onChange={() => onToggleMod(mod.id)}
                    disabled={noModsKillSwitch}
                    className="mt-1 h-4 w-4 accent-[#FF5FA2] cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-medium text-[#F7F2EE]">{mod.name}</span>
                      <span className="text-xs font-mono text-[#958CA3]">
                        v{mod.version} · {mod.kind} · {mod.author}
                      </span>
                      {mod.riskTag === 'rtx-only' && (
                        <span className="text-[11px] font-medium text-[#FF7A86]">RTX-only</span>
                      )}
                      {mod.riskTag === 'mnk-conflict' && (
                        <span className="text-[11px] font-medium text-[#FFC24B]">KBM conflict</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#BDB4C8] leading-relaxed">{mod.notes}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${mod.name} up`}
                    disabled={idx === 0}
                    onClick={() => onMoveMod(mod.id, -1)}
                    className="p-1.5 rounded-md border border-[#2E2840] hover:bg-[#262136] disabled:opacity-40 text-[#BDB4C8] hover:text-[#F7F2EE] cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${mod.name} down`}
                    disabled={idx === mods.length - 1}
                    onClick={() => onMoveMod(mod.id, 1)}
                    className="p-1.5 rounded-md border border-[#2E2840] hover:bg-[#262136] disabled:opacity-40 text-[#BDB4C8] hover:text-[#F7F2EE] cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {mod.id !== 'vise-core' && (
                    <button
                      type="button"
                      aria-label={`Remove ${mod.name}`}
                      onClick={() => onRemoveMod(mod.id)}
                      className="p-1.5 rounded-md border border-[#2E2840] hover:bg-[#FF4D5E]/15 text-[#BDB4C8] hover:text-[#FF7A86] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Add Mod Form + Contract Info */}
        <div className="lg:col-span-4 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 space-y-3"
          >
            <h2 className="text-sm font-semibold text-[#F7F2EE]">Add Mod Entry</h2>
            <div>
              <label htmlFor="mod-name" className="block text-xs text-[#BDB4C8] mb-1">
                Name
              </label>
              <input
                id="mod-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Vice City Lighting Tweak"
                className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-xs text-[#F7F2EE] placeholder:text-[#6A6377] focus:border-[#FF5FA2] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="mod-kind" className="block text-xs text-[#BDB4C8] mb-1">
                  Type
                </label>
                <select
                  id="mod-kind"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as ViseModEntry['kind'])}
                  className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#0D0B14] px-2.5 text-xs text-[#F7F2EE] focus:border-[#FF5FA2] focus:outline-none"
                >
                  <option value="luau">Luau script</option>
                  <option value="asi">ASI plugin</option>
                  <option value="dll-proxy">DLL proxy</option>
                  <option value="texture">Texture pack</option>
                </select>
              </div>
              <div>
                <label htmlFor="mod-version" className="block text-xs text-[#BDB4C8] mb-1">
                  Version
                </label>
                <input
                  id="mod-version"
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-xs text-[#F7F2EE] focus:border-[#FF5FA2] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mod-author" className="block text-xs text-[#BDB4C8] mb-1">
                Author
              </label>
              <input
                id="mod-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author or repo"
                className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-xs text-[#F7F2EE] placeholder:text-[#6A6377] focus:border-[#FF5FA2] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="mod-notes" className="block text-xs text-[#BDB4C8] mb-1">
                Notes
              </label>
              <textarea
                id="mod-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional compatibility note..."
                className="w-full rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 py-2 text-xs text-[#F7F2EE] placeholder:text-[#6A6377] focus:border-[#FF5FA2] focus:outline-none resize-none"
              />
            </div>

            {formError && <p className="text-xs text-[#FF7A86]">{formError}</p>}

            <button
              type="submit"
              className="w-full h-9 rounded-lg pink-gradient text-[#14090C] text-xs font-semibold hover:opacity-95 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to load order
            </button>
          </form>

          <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 space-y-2.5 text-xs">
            <h2 className="text-sm font-semibold text-[#F7F2EE]">Preserved User Files</h2>
            <p className="text-[#BDB4C8] leading-relaxed">
              During atomic VISE upgrades (verified against{' '}
              <span className="font-mono text-[#F7F2EE]">{VISE_CONTRACT.checksumFile}</span>, max{' '}
              {VISE_CONTRACT.maxZipMiB} MiB ZIP), these files are kept intact:
            </p>
            <ul className="space-y-1 font-mono text-[#FF9BC4]">
              {VISE_CONTRACT.preservedUserFiles.map((file) => (
                <li key={file}>• {file}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
