import { AchievementEntry, AchievementProgress, AchievementTier } from './types';

export const PLATINUM_ID = 1000;
export const BASE_ACHIEVEMENT_COUNT = 54;
export const TOTAL_GAMERSCORE = 1000;
export const PRIMARY_TITLE_IDS = ['0x7952987A', '0x2053159A'] as const;

const a = (
  id: number,
  title: string,
  description: string,
  gamerscore: number,
  tier: AchievementTier,
  maxValue: number,
  hidden = false
): AchievementEntry => ({ id, title, description, gamerscore, tier, maxValue, hidden });

/**
 * Exact 55-entry Leonida / Vice City catalog ported from
 * crates/larp-hle/src/achievements/catalog.rs (BUILTIN_CATALOG).
 * Breakdown: 46 Bronze (560G), 6 Silver (240G), 2 Gold (200G), 1 Mythic (0G).
 */
export const ACHIEVEMENT_CATALOG: AchievementEntry[] = [
  a(1, 'Keys Arrival', 'Complete the opening story sequence in Leonida.', 10, 'Bronze', 1, true),
  a(2, 'Fresh Out of Parole', 'Reunite and establish a foothold on the coast.', 10, 'Bronze', 1, true),
  a(3, 'First Score', 'Pull off your first major job together.', 10, 'Bronze', 1, true),
  a(4, 'Vice Lights', 'Reach the Vice City chapter of the story.', 10, 'Bronze', 1, true),
  a(5, 'Low Tide, High Stakes', 'Finish the Grassrivers story arc.', 15, 'Bronze', 1, true),
  a(6, 'Port Authority', 'Complete the Port Gellhorn story chapter.', 15, 'Bronze', 1, true),
  a(7, 'Into the Hills', 'Complete the Mount Kalaga story chapter.', 15, 'Bronze', 1, true),
  a(8, 'Neon Fallout', 'Survive the mid-story turning point.', 15, 'Bronze', 1, true),
  a(9, 'All Bets In', 'Complete the penultimate heist setup.', 15, 'Bronze', 1, true),
  a(10, 'Heat Wave', 'Escape the state-wide crackdown.', 15, 'Bronze', 1, true),
  a(11, 'Point of No Return', 'Lock in your plan for the final job.', 15, 'Bronze', 1, true),
  a(12, 'Sunset Over Vice', 'Complete the main story finale.', 100, 'Gold', 1, true),
  a(13, 'State Champion', 'Reach 100% total game completion across Leonida.', 100, 'Gold', 100, false),
  a(14, 'Daredevil Circuit', 'Complete all 250 stunt challenges across the state.', 40, 'Silver', 250, false),
  a(15, 'Jack of All Trades', 'Try all 9 distinct recreation and side activity types.', 15, 'Bronze', 9, false),
  a(16, 'Deadeye Discipline', 'Clear all 42 shooting range drills.', 15, 'Bronze', 42, false),
  a(17, 'Airspace Ace', 'Win all 14 drone race courses.', 15, 'Bronze', 14, false),
  a(18, 'Street Legend', 'Finish first in 20 sanctioned street and off-road races.', 15, 'Bronze', 20, false),
  a(19, 'Clean Getaway', 'Lose a maximum-level police pursuit.', 10, 'Bronze', 1, false),
  a(20, 'Two-Lane Drift', 'Hold a clean continuous drift at high speed.', 10, 'Bronze', 1, false),
  a(21, 'Full Throttle', 'Reach top speed in a tuned performance car.', 10, 'Bronze', 1, false),
  a(22, 'Coastal Flyer', 'Pilot an aircraft cleanly under key bridges.', 10, 'Bronze', 1, false),
  a(23, 'Deep Water', 'Explore the reefs and wrecks off the Leonida Keys.', 10, 'Bronze', 1, false),
  a(24, 'Local Legends', 'Complete all 8 stranger storylines across Leonida.', 40, 'Silver', 8, false),
  a(25, 'Good Samaritan', 'Step in to resolve a roadside world encounter.', 10, 'Bronze', 1, false),
  a(26, 'Night Owl', 'Visit a club and take in a full late-night set.', 10, 'Bronze', 1, false),
  a(27, 'Inner Calm', 'Discover and complete all 18 meditation spots.', 15, 'Bronze', 18, false),
  a(28, 'Picture Perfect', 'Capture and save a scenic shot with Photo Studio.', 10, 'Bronze', 1, false),
  a(29, 'Full Deck', 'Assemble all 3 collectible card sets.', 15, 'Bronze', 3, false),
  a(30, 'Checked In Everywhere', 'Log in at all 100 social check-in landmarks.', 40, 'Silver', 100, false),
  a(31, 'Challenge Accepted', 'Complete 50 gameplay and mastery challenges.', 40, 'Silver', 50, false),
  a(32, 'Custom Ride', 'Fully upgrade a personal vehicle at a mod shop.', 10, 'Bronze', 1, false),
  a(33, 'Fresh Fit', 'Assemble a custom outfit across every apparel slot.', 10, 'Bronze', 1, false),
  a(34, 'Motorhead', 'Drive 100 unique vehicle models across Leonida.', 15, 'Bronze', 100, false),
  a(35, 'Open Water', 'Cross the channel on a personal watercraft.', 10, 'Bronze', 1, false),
  a(36, 'Swamp Runner', 'Navigate the wetlands at speed in an airboat.', 10, 'Bronze', 1, false),
  a(37, 'Backcountry Tracker', 'Observe rare wildlife in the northern wilds.', 10, 'Bronze', 1, false),
  a(38, 'Silent Approach', 'Clear an enemy compound without tripping an alarm.', 10, 'Bronze', 1, false),
  a(39, 'Vault Cracker', 'Crack all 5 regional bank vaults.', 15, 'Bronze', 5, false),
  a(40, 'High Roller', 'Win a big payout at a local wagering venue.', 10, 'Bronze', 1, false),
  a(41, 'Cartographer', 'Reveal all 52 map regions across Leonida.', 40, 'Silver', 52, false),
  a(42, 'Turf Cleared', 'Shut down all 9 rival gang operations.', 40, 'Silver', 9, false),
  a(43, 'Partner Sync', 'Execute a seamless dual-character takedown.', 10, 'Bronze', 1, false),
  a(44, 'Bounty Hunter', 'Bring in a high-value bail target alive.', 10, 'Bronze', 1, false),
  a(45, 'Off the Grid', 'Evade search helicopters from the wilderness.', 10, 'Bronze', 1, true),
  a(46, 'Urban Legend', 'Uncover a hidden Leonida urban myth encounter.', 10, 'Bronze', 1, true),
  a(47, 'Crossroads', 'Reach 500 cumulative world reputation choices.', 20, 'Bronze', 500, false),
  a(48, 'Air Support', 'Land a helicopter on a downtown skyscraper pad.', 10, 'Bronze', 1, false),
  a(49, 'Precision Driver', 'Finish a timed point-to-point run with zero collisions.', 10, 'Bronze', 1, false),
  a(50, 'Arsenal Ready', 'Customize a full loadout with optics and grips.', 10, 'Bronze', 1, false),
  a(51, 'Dirty Money', 'Collect 250,000 in marked bills.', 15, 'Bronze', 250000, false),
  a(52, 'Big Spender', 'Spend 100,000 across shops and services.', 15, 'Bronze', 100000, false),
  a(53, 'Real Estate Mogul', 'Acquire all 8 purchasable garages.', 15, 'Bronze', 8, false),
  a(54, 'Scooter Duo', 'Cruise 10 miles alongside your partner on scooters.', 10, 'Bronze', 10, false),
  a(PLATINUM_ID, 'King of Leonida', 'Unlock all 54 base achievements.', 0, 'Mythic', BASE_ACHIEVEMENT_COUNT, false),
];

export type AchievementStateMap = Record<number, AchievementProgress>;

export function summarizeAchievements(state: AchievementStateMap): {
  unlockedBase: number;
  gamerscore: number;
  platinumUnlocked: boolean;
  pct: number;
} {
  let unlockedBase = 0;
  let gamerscore = 0;
  for (const entry of ACHIEVEMENT_CATALOG) {
    if (entry.id === PLATINUM_ID) continue;
    const rec = state[entry.id];
    if (rec?.unlockedAt) {
      unlockedBase += 1;
      gamerscore += entry.gamerscore;
    }
  }
  const platinumUnlocked = unlockedBase >= BASE_ACHIEVEMENT_COUNT;
  return {
    unlockedBase,
    gamerscore,
    platinumUnlocked,
    pct: Math.round((unlockedBase / BASE_ACHIEVEMENT_COUNT) * 100),
  };
}

export function toggleAchievementUnlock(
  state: AchievementStateMap,
  id: number,
  nowIso = new Date().toISOString()
): AchievementStateMap {
  if (id === PLATINUM_ID) return state;
  const entry = ACHIEVEMENT_CATALOG.find((e) => e.id === id);
  if (!entry) return state;
  const next: AchievementStateMap = { ...state };
  if (next[id]?.unlockedAt) {
    delete next[id];
  } else {
    next[id] = { progress: entry.maxValue, unlockedAt: nowIso };
  }
  const summary = summarizeAchievements(next);
  if (summary.platinumUnlocked) {
    next[PLATINUM_ID] = { progress: BASE_ACHIEVEMENT_COUNT, unlockedAt: next[PLATINUM_ID]?.unlockedAt ?? nowIso };
  } else {
    delete next[PLATINUM_ID];
  }
  return next;
}
