import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, EyeOff, RotateCcw, Search, Trophy } from 'lucide-react';
import {
  ACHIEVEMENT_CATALOG,
  AchievementStateMap,
  BASE_ACHIEVEMENT_COUNT,
  PLATINUM_ID,
  summarizeAchievements,
  TOTAL_GAMERSCORE,
} from '../data/achievements';
import { AchievementTier } from '../data/types';

interface AchievementsViewProps {
  progress: AchievementStateMap;
  onToggleUnlock: (id: number) => void;
  onResetAll: () => void;
}

type FilterMode = 'all' | 'unlocked' | 'locked' | 'hidden' | AchievementTier;

const TIER_COLORS: Record<AchievementTier, string> = {
  Bronze: 'text-[#FFA27A]',
  Silver: 'text-[#BDB4C8]',
  Gold: 'text-[#FFC24B]',
  Mythic: 'text-[#FF5FA2]',
};

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  progress,
  onToggleUnlock,
  onResetAll,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [revealSpoilers, setRevealSpoilers] = useState(false);

  const summary = useMemo(() => summarizeAchievements(progress), [progress]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACHIEVEMENT_CATALOG.filter((entry) => {
      const unlocked = Boolean(progress[entry.id]?.unlockedAt);
      if (filter === 'unlocked' && !unlocked) return false;
      if (filter === 'locked' && unlocked) return false;
      if (filter === 'hidden' && !entry.hidden) return false;
      if (['Bronze', 'Silver', 'Gold', 'Mythic'].includes(filter) && entry.tier !== filter) {
        return false;
      }
      if (!q) return true;
      return `${entry.id} ${entry.title} ${entry.description} ${entry.tier}`.toLowerCase().includes(q);
    });
  }, [filter, query, progress]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F7F2EE]">
            Achievements Catalog
          </h1>
          <p className="mt-1 text-sm text-[#BDB4C8]">
            Official 55-entry Leonida / Vice City catalog (IDs 1–54 + Mythic #1000), saved locally in your browser.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#4A4160] bg-[#15121F] hover:bg-[#262136] text-xs font-medium text-[#F7F2EE] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset progress
        </button>
      </div>

      {/* Summary Banner */}
      <section className="rounded-2xl border border-[#2E2840] bg-[#15121F] p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl pink-gradient flex items-center justify-center text-[#14090C] shrink-0">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-semibold text-[#F7F2EE] tabular-nums">
              {summary.gamerscore} / {TOTAL_GAMERSCORE} G
              <span className="ml-2.5 text-sm font-normal text-[#FF9BC4]">
                {summary.unlockedBase} / {BASE_ACHIEVEMENT_COUNT} base unlocked
              </span>
            </div>
            <div className="mt-0.5 text-xs text-[#958CA3]">
              46 Bronze (560G) · 6 Silver (240G) · 2 Gold (200G) · 1 Mythic (0G)
              {summary.platinumUnlocked ? ' · King of Leonida UNLOCKED' : ''}
            </div>
          </div>
        </div>

        <div className="w-full md:w-64">
          <div className="flex justify-between text-xs text-[#BDB4C8] mb-1.5 tabular-nums">
            <span>Completion</span>
            <span className="font-mono text-[#F7F2EE]">{summary.pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#07060B] overflow-hidden border border-[#2E2840]">
            <div
              className="h-full pink-gradient transition-all duration-300"
              style={{ width: `${summary.pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All (55)'],
              ['unlocked', 'Unlocked'],
              ['locked', 'Locked'],
              ['hidden', 'Hidden'],
              ['Bronze', 'Bronze'],
              ['Silver', 'Silver'],
              ['Gold', 'Gold'],
              ['Mythic', 'Mythic'],
            ] as Array<[FilterMode, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                filter === id
                  ? 'border-[#FF5FA2]/70 bg-[#FF5FA2]/15 text-[#F7F2EE]'
                  : 'border-[#2E2840] bg-[#15121F] text-[#BDB4C8] hover:text-[#F7F2EE]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-1.5 text-xs text-[#BDB4C8] whitespace-nowrap cursor-pointer">
            <input
              type="checkbox"
              checked={revealSpoilers}
              onChange={(e) => setRevealSpoilers(e.target.checked)}
              className="accent-[#FF5FA2]"
            />
            Reveal spoilers
          </label>
          <div className="relative w-56 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#958CA3]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search achievements..."
              className="h-9 w-full rounded-lg border border-[#4A4160] bg-[#15121F] pl-9 pr-3 text-xs text-[#F7F2EE] placeholder:text-[#958CA3] focus:border-[#FF5FA2] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Achievement List */}
      <div className="rounded-2xl border border-[#2E2840] bg-[#15121F] divide-y divide-[#2E2840]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#958CA3]">
            No achievements match this filter.
          </div>
        ) : (
          filtered.map((entry) => {
            const rec = progress[entry.id];
            const unlocked = Boolean(rec?.unlockedAt);
            const isMasked = entry.hidden && !unlocked && !revealSpoilers;
            const isPlatinum = entry.id === PLATINUM_ID;
            return (
              <div
                key={entry.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  unlocked ? 'bg-[#FF5FA2]/[0.06]' : 'hover:bg-[#1D1929]/55'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Award className={`h-5 w-5 mt-0.5 shrink-0 ${unlocked ? 'text-[#FF5FA2]' : TIER_COLORS[entry.tier]}`} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xs text-[#958CA3] tabular-nums">
                        #{entry.id}
                      </span>
                      <span className="text-sm font-medium text-[#F7F2EE]">
                        {isMasked ? 'Hidden story achievement' : entry.title}
                      </span>
                      <span className={`text-xs font-medium ${TIER_COLORS[entry.tier]}`}>
                        {entry.tier}
                      </span>
                      <span className="text-xs font-mono text-[#BDB4C8] tabular-nums">
                        {entry.gamerscore}G
                      </span>
                      {entry.hidden && (
                        <EyeOff className="h-3.5 w-3.5 text-[#958CA3]" aria-label="Hidden spoiler" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#BDB4C8] leading-relaxed">
                      {isMasked
                        ? 'Unlock or enable "Reveal spoilers" to view details.'
                        : entry.description}
                    </p>
                    {unlocked && rec?.unlockedAt && (
                      <div className="mt-1 text-[11px] font-mono text-[#FF9BC4]">
                        Unlocked {new Date(rec.unlockedAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {isPlatinum ? (
                    <span className="text-xs font-medium text-[#958CA3] px-3 py-1.5">
                      {unlocked ? 'Earned' : 'Auto (54/54)'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleUnlock(entry.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        unlocked
                          ? 'border-[#FF5FA2]/60 bg-[#FF5FA2]/15 text-[#FF9BC4] hover:bg-[#FF5FA2]/25'
                          : 'border-[#4A4160] bg-[#1D1929] text-[#F7F2EE] hover:bg-[#262136]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {unlocked ? 'Unlocked' : 'Mark unlocked'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
