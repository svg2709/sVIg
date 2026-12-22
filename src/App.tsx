import React, { useEffect, useMemo, useState } from 'react';
import { Undo2 } from 'lucide-react';
import { BuiltinPreset, ConfigDoc, HardwareProfile, TabId, ViseModEntry } from './data/types';
import {
  applyPreset,
  BUILTIN_PRESETS,
  createInitialConfig,
  detectActivePreset,
  exportLmbToml,
  HARDWARE_PROFILES,
} from './data/presets';
import { evaluateConflicts } from './data/conflicts';
import {
  AchievementStateMap,
  toggleAchievementUnlock,
} from './data/achievements';
import { INITIAL_VISE_MODS } from './data/viseMods';
import { DEFAULT_GAME_PATH, SVIG_VERSION } from './data/systemProfile';
import { HomeView } from './components/HomeView';
import { SettingsSectionView } from './components/SettingsSectionView';
import { ModsView } from './components/ModsView';
import { AchievementsView } from './components/AchievementsView';
import { ToolsView } from './components/ToolsView';

const STORAGE_CONFIG = 'svig-config-y540-v1';
const STORAGE_ACHIEVEMENTS = 'svig-achievements-v1';
const STORAGE_MODS = 'svig-vise-mods-v1';
const STORAGE_NO_MODS = 'svig-no-mods-v1';

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'settings', label: 'Settings' },
  { id: 'mods', label: 'Mods' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'tools', label: 'Tools' },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Ignore storage read errors
  }
  return fallback;
}

function loadInitialConfig(): ConfigDoc {
  const parsed = loadJson<ConfigDoc | null>(STORAGE_CONFIG, null);
  if (parsed && typeof parsed === 'object' && parsed.graphics) {
    return parsed;
  }
  return createInitialConfig();
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [config, setConfig] = useState<ConfigDoc>(loadInitialConfig);
  const [previousConfig, setPreviousConfig] = useState<ConfigDoc | null>(null);
  const [hardware, setHardware] = useState<HardwareProfile>(HARDWARE_PROFILES[0]); // Legion Y540 default
  const [mods, setMods] = useState<ViseModEntry[]>(() =>
    loadJson<ViseModEntry[]>(STORAGE_MODS, INITIAL_VISE_MODS)
  );
  const [noModsKillSwitch, setNoModsKillSwitch] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_NO_MODS, false)
  );
  const [achievements, setAchievements] = useState<AchievementStateMap>(() =>
    loadJson<AchievementStateMap>(STORAGE_ACHIEVEMENTS, {})
  );
  const [toast, setToast] = useState<{ message: string; canUndo?: boolean } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACHIEVEMENTS, JSON.stringify(achievements));
    } catch {
      // Ignore
    }
  }, [achievements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MODS, JSON.stringify(mods));
    } catch {
      // Ignore
    }
  }, [mods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NO_MODS, JSON.stringify(noModsKillSwitch));
    } catch {
      // Ignore
    }
  }, [noModsKillSwitch]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const activePreset = useMemo(() => detectActivePreset(config), [config]);
  const conflicts = useMemo(() => evaluateConflicts(config, hardware), [config, hardware]);

  const notify = (message: string, canUndo = false) => {
    setToast({ message, canUndo });
  };

  const handleUpdate = (section: string, key: string, value: string) => {
    setPreviousConfig(config);
    setConfig((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] ?? {}),
        [key]: value,
      },
    }));
    notify(`Updated [${section}] ${key} = ${value}`, true);
  };

  const handleResetRawKey = (key: string) => {
    setPreviousConfig(config);
    setConfig((prev) => {
      const nextRaw = { ...(prev.raw_block ?? {}) };
      delete nextRaw[key];
      return { ...prev, raw_block: nextRaw };
    });
    notify(`Cleared [raw_block] ${key}`, true);
  };

  const handleApplyPreset = (preset: BuiltinPreset) => {
    setPreviousConfig(config);
    setConfig((prev) => applyPreset(prev, preset));
    notify(`Applied ${preset.label} preset`, true);
  };

  const handleResetToDefaults = () => {
    setPreviousConfig(config);
    setConfig(createInitialConfig());
    setHardware(HARDWARE_PROFILES[0]);
    notify(`Reset to ${BUILTIN_PRESETS[0].label} (Legion Y540 defaults)`, true);
  };

  const handleApplyFix = (fixes: Array<{ section: string; key: string; value: string }>) => {
    setPreviousConfig(config);
    setConfig((prev) => {
      const next: ConfigDoc = {};
      for (const [sec, kv] of Object.entries(prev)) {
        next[sec] = { ...kv };
      }
      for (const fix of fixes) {
        if (!next[fix.section]) next[fix.section] = {};
        next[fix.section][fix.key] = fix.value;
      }
      return next;
    });
    notify('Applied conflict fix', true);
  };

  const handleImportPatch = (patch: ConfigDoc, name: string) => {
    setPreviousConfig(config);
    setConfig((prev) => {
      const next: ConfigDoc = {};
      for (const [sec, kv] of Object.entries(prev)) {
        next[sec] = { ...kv };
      }
      for (const [sec, kv] of Object.entries(patch)) {
        if (!next[sec]) next[sec] = {};
        Object.assign(next[sec], kv);
      }
      return next;
    });
    notify(`Imported preset "${name}"`, true);
  };

  const handleUndo = () => {
    if (!previousConfig) return;
    setConfig(previousConfig);
    setPreviousConfig(null);
    setToast({ message: 'Reverted last change' });
  };

  const handleDownloadToml = () => {
    const content = exportLmbToml(config, false);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lmb.toml';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded lmb.toml');
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`Copied ${label}`);
    } catch {
      notify('Clipboard unavailable in this context');
    }
  };

  const handleCopyLaunchCmd = () => {
    const consoleProfile = config.meta?.console ?? 'series-s';
    const exeName = hardware.cpuArch === 'zen5' ? 'bin\\larp-znver5.exe' : 'bin\\larp.exe';
    const streamBudget = config.graphics?.stream_budget ?? '3200';
    const cmd = `${exeName} run "${DEFAULT_GAME_PATH}" --execute --console ${consoleProfile} --stream-budget ${streamBudget}`;
    void handleCopyText(cmd, 'Windows launch command');
  };

  const handleToggleMod = (id: string) => {
    setMods((prev) => prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)));
  };

  const handleMoveMod = (id: string, dir: -1 | 1) => {
    setMods((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      if (idx === -1) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleAddMod = (entry: Omit<ViseModEntry, 'id'>) => {
    setMods((prev) => [...prev, { ...entry, id: `mod-${Date.now()}` }]);
  };

  const handleRemoveMod = (id: string) => {
    setMods((prev) => prev.filter((m) => m.id !== id));
    notify('Removed mod from load order');
  };

  const handleToggleAchievement = (id: number) => {
    setAchievements((prev) => toggleAchievementUnlock(prev, id));
  };

  const handleResetAchievements = () => {
    setAchievements({});
    notify('Reset achievement progress');
  };

  return (
    <div className="min-h-screen dusk-backdrop flex flex-col">
      {/* Three-zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#2E2840] bg-[#0D0B14]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span className="h-2.5 w-2.5 rounded-full pink-gradient shrink-0" />
            <span className="text-lg font-bold tracking-tight text-[#F7F2EE] whitespace-nowrap">
              sVIg
            </span>
          </button>

          <nav
            aria-label="Primary"
            className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#F7F2EE]' : 'text-[#BDB4C8] hover:text-[#F7F2EE]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 pink-gradient" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadToml}
              className="px-4 py-2 rounded-lg pink-gradient text-[#14090C] text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0 transition-opacity cursor-pointer"
            >
              Export lmb.toml
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-7">
        {activeTab === 'home' && (
          <HomeView
            config={config}
            activePreset={activePreset}
            hardware={hardware}
            hardwareList={HARDWARE_PROFILES}
            conflicts={conflicts}
            onSelectHardware={setHardware}
            onApplyPreset={handleApplyPreset}
            onUpdateSetting={handleUpdate}
            onResetToDefaults={handleResetToDefaults}
            onApplyFix={handleApplyFix}
            onCopyText={handleCopyText}
            onCopyLaunchCmd={handleCopyLaunchCmd}
            onDownloadToml={handleDownloadToml}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsSectionView
            config={config}
            onUpdate={handleUpdate}
            onResetRawKey={handleResetRawKey}
          />
        )}
        {activeTab === 'mods' && (
          <ModsView
            mods={mods}
            noModsKillSwitch={noModsKillSwitch}
            kbmEnabled={config.controls?.kbm_enabled === 'on'}
            onToggleNoMods={setNoModsKillSwitch}
            onToggleMod={handleToggleMod}
            onMoveMod={handleMoveMod}
            onAddMod={handleAddMod}
            onRemoveMod={handleRemoveMod}
            onNotify={(msg) => notify(msg)}
          />
        )}
        {activeTab === 'achievements' && (
          <AchievementsView
            progress={achievements}
            onToggleUnlock={handleToggleAchievement}
            onResetAll={handleResetAchievements}
          />
        )}
        {activeTab === 'tools' && (
          <ToolsView
            config={config}
            onImportPatch={handleImportPatch}
            onNotify={(msg) => notify(msg)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#2E2840] py-5">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#958CA3]">
          <span>
            sVIg v{SVIG_VERSION} · Legion Y540 · KernelOS 11 23H2 · Native Rust builds via GitHub Actions
          </span>
          <span>GPL-3.0-or-later · Preview state saved locally</span>
        </div>
      </footer>

      {/* Undo Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-[#FF5FA2]/50 bg-[#1D1929] px-4 py-2.5 text-xs text-[#F7F2EE] shadow-lg"
        >
          <span>{toast.message}</span>
          {toast.canUndo && previousConfig && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 font-medium text-[#FF9BC4] hover:underline cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
