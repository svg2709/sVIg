import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ConfigDoc, SettingTab } from '../data/types';
import { RAW_BLOCK_REGISTRY, REGISTRY } from '../data/registry';
import { SettingControl } from './SettingControl';

interface SettingsSectionViewProps {
  config: ConfigDoc;
  onUpdate: (section: string, key: string, value: string) => void;
  onResetRawKey: (key: string) => void;
}

const SUBTABS: Array<{ id: string; label: string; tabs: SettingTab[]; includeRaw?: boolean }> = [
  { id: 'graphics', label: 'Graphics', tabs: ['Graphics'] },
  { id: 'display', label: 'Display & HDR', tabs: ['DisplayHdr'] },
  { id: 'controls', label: 'Controls & Audio', tabs: ['Controls'] },
  { id: 'overlay', label: 'Overlay & HUD', tabs: ['OverlayHud'] },
  { id: 'prelaunch', label: 'Memory & Add-ons', tabs: ['PreLaunch'] },
  { id: 'experimental', label: 'Experimental', tabs: ['Experimental'] },
  { id: 'raw', label: 'Raw Title Block', tabs: [], includeRaw: true },
];

export const SettingsSectionView: React.FC<SettingsSectionViewProps> = ({
  config,
  onUpdate,
  onResetRawKey,
}) => {
  const [activeSub, setActiveSub] = useState(SUBTABS[0].id);
  const [query, setQuery] = useState('');

  const resolvedSub = useMemo(
    () => SUBTABS.find((s) => s.id === activeSub) ?? SUBTABS[0],
    [activeSub]
  );

  const normalizedQuery = query.trim().toLowerCase().replace(/[_-]/g, ' ');

  const items = useMemo(() => {
    if (resolvedSub.includeRaw) return [];
    const base = normalizedQuery
      ? REGISTRY
      : REGISTRY.filter((def) => resolvedSub.tabs.includes(def.tab));
    return base.filter((def) => {
      if (!normalizedQuery) return true;
      const hay = `${def.label} ${def.key} ${def.section} ${def.backend} ${def.description ?? ''}`
        .toLowerCase()
        .replace(/[_-]/g, ' ');
      return normalizedQuery.split(/\s+/).every((term) => hay.includes(term));
    });
  }, [resolvedSub, normalizedQuery]);

  const rawItems = useMemo(() => {
    if (!resolvedSub.includeRaw) return [];
    return RAW_BLOCK_REGISTRY.filter((raw) => {
      if (!normalizedQuery) return true;
      const hay = `${raw.label} ${raw.key} ${raw.offset}`.toLowerCase().replace(/[_-]/g, ' ');
      return normalizedQuery.split(/\s+/).every((term) => hay.includes(term));
    });
  }, [resolvedSub, normalizedQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F7F2EE]">Settings</h1>
          <p className="mt-1 text-sm text-[#BDB4C8] max-w-2xl">
            Full <span className="font-mono text-[#F7F2EE]">lmb.toml</span> registry, HDR10 calibration,
            DualSense/KBM controls, memory limits, and raw title-block offsets.
          </p>
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#958CA3]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter settings..."
            className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#15121F] pl-9 pr-3 text-sm text-[#F7F2EE] placeholder:text-[#958CA3] focus:border-[#FF5FA2] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[#2E2840] bg-[#15121F] w-fit">
        {SUBTABS.map((tab) => {
          const active = resolvedSub.id === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSub(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FF5FA2]/20 text-[#F7F2EE] border border-[#FF5FA2]/40'
                  : 'text-[#BDB4C8] hover:text-[#F7F2EE] border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] overflow-hidden">
        {resolvedSub.includeRaw ? (
          rawItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#958CA3]">
              No raw block settings match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="divide-y divide-[#2E2840]">
              {rawItems.map((raw) => {
                const value = config.raw_block?.[raw.key] ?? '';
                return (
                  <div
                    key={raw.key}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-5 hover:bg-[#1D1929]/55 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#F7F2EE]">{raw.label}</div>
                      <div className="mt-0.5 text-xs font-mono text-[#958CA3]">
                        [raw_block] {raw.key} · offset {raw.offset} · {raw.kind}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={raw.label}
                        value={value}
                        onChange={(e) => {
                          if (e.target.value === '') {
                            onResetRawKey(raw.key);
                          } else {
                            onUpdate('raw_block', raw.key, e.target.value);
                          }
                        }}
                        className="h-9 min-w-[140px] rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-sm text-[#F7F2EE] focus:border-[#FF5FA2] focus:outline-none cursor-pointer"
                      >
                        <option value="">inherit (unset)</option>
                        {raw.choices.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#958CA3]">
            No settings match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          items.map((def) => (
            <SettingControl
              key={`${def.section}.${def.key}`}
              def={def}
              value={config[def.section]?.[def.key] ?? def.defaultValue}
              onChange={(val) => onUpdate(def.section, def.key, val)}
              onReset={() => onUpdate(def.section, def.key, def.defaultValue)}
            />
          ))
        )}
      </div>
    </div>
  );
};
