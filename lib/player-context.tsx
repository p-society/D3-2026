"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import {
  ACHIEVEMENTS,
  ARCADE_THEMES,
  AVATARS,
  EVENT_GHOST_IDS,
  HIDDEN_COIN_IDS,
  SPONSOR_WAVE_IDS,
  WORLDS,
  type AchievementDefinition,
  type AchievementId,
  type ArcadeThemeId,
  type AvatarId,
  type GhostId,
  type WorldId,
} from "./arcade-data";
import { useRetroAudio } from "@/components/retro-audio";

const STORAGE_KEY = "arcadeverse_player_v1";

export interface PlayerState {
  hasSelectedAvatar: boolean;
  selectedAvatar: AvatarId;
  unlockedAvatars: AvatarId[];
  coins: number;
  collectedCoinIds: string[];
  unlockedAchievements: AchievementId[];
  visitedPages: WorldId[];
  discoveredGhosts: GhostId[];
  clearedSponsorWaves: string[];
  reducedMotion: boolean;
  soundEnabled: boolean;
  crtEnabled: boolean;
  theme: ArcadeThemeId;
  unlockedThemes: ArcadeThemeId[];
  savedEventIds: string[];
  konamiUnlocked: boolean;
}

const DEFAULT_STATE: PlayerState = {
  hasSelectedAvatar: false,
  selectedAvatar: "mario",
  unlockedAvatars: ["mario", "male", "female"],
  coins: 0,
  collectedCoinIds: [],
  unlockedAchievements: [],
  visitedPages: [],
  discoveredGhosts: [],
  clearedSponsorWaves: [],
  reducedMotion: false,
  soundEnabled: false,
  crtEnabled: true,
  theme: "neon",
  unlockedThemes: ["neon", "clean"],
  savedEventIds: [],
  konamiUnlocked: false,
};

interface PlayerContextValue {
  state: PlayerState;
  hydrated: boolean;
  isProfileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  recentAchievement: AchievementDefinition | null;
  dismissAchievement: () => void;
  selectAvatar: (id: AvatarId) => void;
  confirmInitialAvatar: (id: AvatarId) => void;
  unlockAvatar: (id: AvatarId) => boolean;
  collectCoin: (coinId: string, amount?: number) => boolean;
  spendCoins: (amount: number) => boolean;
  hasCollectedCoin: (coinId: string) => boolean;
  visitWorld: (worldId: WorldId) => void;
  discoverGhost: (ghostId: GhostId) => void;
  clearSponsorWave: (waveId: string, coinReward?: number) => void;
  clearAllSponsorWaves: () => void;
  toggleReducedMotion: () => void;
  toggleCrt: () => void;
  selectOrUnlockTheme: (id: ArcadeThemeId) => boolean;
  toggleSavedEvent: (eventId: string) => void;
  unlockKonami: () => boolean;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error("usePlayer must be used within PlayerProvider");
  }
  return ctx;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [achievementQueue, setAchievementQueue] = useState<
    AchievementDefinition[]
  >([]);
  const { setSoundEnabled, playSfx } = useRetroAudio();
  const playSfxRef = useRef(playSfx);
  useEffect(() => {
    playSfxRef.current = playSfx;
  }, [playSfx]);

  // Hydrate from localStorage + prefers-reduced-motion
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PlayerState>;
        const merged: PlayerState = {
          ...DEFAULT_STATE,
          ...parsed,
          unlockedAvatars: Array.from(
            new Set<AvatarId>([
              "mario",
              "male",
              "female",
              ...(parsed.unlockedAvatars ?? []),
            ])
          ),
          collectedCoinIds: Array.from(new Set(parsed.collectedCoinIds ?? [])),
          unlockedAchievements: Array.from(
            new Set(parsed.unlockedAchievements ?? [])
          ),
          visitedPages: Array.from(new Set(parsed.visitedPages ?? [])),
          discoveredGhosts: Array.from(new Set(parsed.discoveredGhosts ?? [])),
          clearedSponsorWaves: Array.from(
            new Set(parsed.clearedSponsorWaves ?? [])
          ),
          reducedMotion:
            typeof parsed.reducedMotion === "boolean"
              ? parsed.reducedMotion
              : prefersReduced,
          soundEnabled: false, // Sound always starts off by default on load
          crtEnabled:
            typeof parsed.crtEnabled === "boolean" ? parsed.crtEnabled : true,
          theme: parsed.theme ?? "neon",
          unlockedThemes: Array.from(
            new Set<ArcadeThemeId>([
              "neon",
              "clean",
              ...(parsed.unlockedThemes ?? []),
            ])
          ),
          savedEventIds: Array.from(new Set(parsed.savedEventIds ?? [])),
          konamiUnlocked: Boolean(parsed.konamiUnlocked),
        };
        queueMicrotask(() => {
          setState(merged);
          setHydrated(true);
        });
      } else {
        queueMicrotask(() => {
          setState((prev) => ({
            ...prev,
            reducedMotion: prefersReduced,
            soundEnabled: false,
          }));
          setHydrated(true);
        });
      }
    } catch {
      // Ignore storage errors
      queueMicrotask(() => setHydrated(true));
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Sync reducedMotion, theme, and CRT attributes on <html>
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.dataset.reducedMotion = state.reducedMotion
      ? "true"
      : "false";
    document.documentElement.dataset.arcadeTheme = state.theme;
    document.documentElement.dataset.crt =
      state.crtEnabled && state.theme !== "clean" && !state.reducedMotion
        ? "true"
        : "false";
  }, [state.reducedMotion, state.theme, state.crtEnabled, hydrated]);

  const queueAchievement = useCallback((ach: AchievementDefinition) => {
    setAchievementQueue((q) =>
      q.some((item) => item.id === ach.id) ? q : [...q, ach]
    );
    playSfxRef.current("powerup");
  }, []);

  // Helper to evaluate and award achievements atomically inside setState
  const evaluateAchievements = useCallback(
    (next: PlayerState): PlayerState => {
      const newlyUnlocked: AchievementDefinition[] = [];
      let updated = { ...next };

      const tryAward = (id: AchievementId, condition: boolean) => {
        if (!condition) return;
        if (updated.unlockedAchievements.includes(id)) return;
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (!def) return;
        updated = {
          ...updated,
          unlockedAchievements: [...updated.unlockedAchievements, id],
          coins: updated.coins + def.reward,
        };
        newlyUnlocked.push(def);
      };

      tryAward("first-steps", updated.visitedPages.includes("home"));
      tryAward(
        "ghost-hunter",
        EVENT_GHOST_IDS.every((g) => updated.discoveredGhosts.includes(g))
      );
      tryAward(
        "sponsor-slayer",
        SPONSOR_WAVE_IDS.every((w) => updated.clearedSponsorWaves.includes(w))
      );
      tryAward(
        "world-traveller",
        WORLDS.every((w) => updated.visitedPages.includes(w.id))
      );
      tryAward("treasure-hunter", updated.collectedCoinIds.length >= 20);
      tryAward(
        "arcade-explorer",
        HIDDEN_COIN_IDS.every((c) => updated.collectedCoinIds.includes(c))
      );
      tryAward("quest-planner", updated.savedEventIds.length >= 3);
      tryAward(
        "pacman-master",
        updated.collectedCoinIds.includes("pacman-level-clear")
      );
      tryAward("konami-master", updated.konamiUnlocked);

      if (newlyUnlocked.length > 0) {
        // Schedule toast outside state updater
        setTimeout(() => {
          newlyUnlocked.forEach(queueAchievement);
        }, 0);
      }

      return updated;
    },
    [queueAchievement]
  );

  const selectAvatar = useCallback((id: AvatarId) => {
    setState((prev) => {
      if (!prev.unlockedAvatars.includes(id)) return prev;
      return { ...prev, selectedAvatar: id, hasSelectedAvatar: true };
    });
  }, []);

  const confirmInitialAvatar = useCallback((id: AvatarId) => {
    setState((prev) => ({
      ...prev,
      selectedAvatar: prev.unlockedAvatars.includes(id) ? id : "mario",
      hasSelectedAvatar: true,
    }));
  }, []);

  const unlockAvatar = useCallback((id: AvatarId): boolean => {
    const def = AVATARS.find((a) => a.id === id);
    if (!def) return false;
    let unlockedNow = false;
    setState((prev) => {
      if (prev.unlockedAvatars.includes(id)) {
        unlockedNow = true;
        return { ...prev, selectedAvatar: id };
      }
      if (prev.coins < def.cost) return prev;
      unlockedNow = true;
      return {
        ...prev,
        coins: prev.coins - def.cost,
        unlockedAvatars: [...prev.unlockedAvatars, id],
        selectedAvatar: id,
      };
    });
    if (unlockedNow) {
      playSfxRef.current("powerup");
    }
    return unlockedNow;
  }, []);

  const collectCoin = useCallback(
    (coinId: string, amount = 5): boolean => {
      let collected = false;
      setState((prev) => {
        if (prev.collectedCoinIds.includes(coinId)) return prev;
        collected = true;
        const next: PlayerState = {
          ...prev,
          coins: prev.coins + amount,
          collectedCoinIds: [...prev.collectedCoinIds, coinId],
        };
        return evaluateAchievements(next);
      });
      if (collected) {
        playSfxRef.current("coin");
      }
      return collected;
    },
    [evaluateAchievements]
  );

  const hasCollectedCoin = useCallback(
    (coinId: string) => state.collectedCoinIds.includes(coinId),
    [state.collectedCoinIds]
  );

  const visitWorld = useCallback(
    (worldId: WorldId) => {
      if (!hydrated) return;
      setState((prev) => {
        if (prev.visitedPages.includes(worldId)) {
          // Ensure achievement consistency if missed
          return evaluateAchievements(prev);
        }
        const next: PlayerState = {
          ...prev,
          visitedPages: [...prev.visitedPages, worldId],
        };
        return evaluateAchievements(next);
      });
    },
    [hydrated, evaluateAchievements]
  );

  const discoverGhost = useCallback(
    (ghostId: GhostId) => {
      setState((prev) => {
        if (prev.discoveredGhosts.includes(ghostId)) return prev;
        const next: PlayerState = {
          ...prev,
          discoveredGhosts: [...prev.discoveredGhosts, ghostId],
        };
        return evaluateAchievements(next);
      });
    },
    [evaluateAchievements]
  );

  const clearSponsorWave = useCallback(
    (waveId: string, coinReward = 5) => {
      const coinKey = `sponsors-${waveId}`;
      setState((prev) => {
        const alreadyCleared = prev.clearedSponsorWaves.includes(waveId);
        const alreadyCollected = prev.collectedCoinIds.includes(coinKey);
        if (alreadyCleared && alreadyCollected) return prev;

        const next: PlayerState = {
          ...prev,
          clearedSponsorWaves: alreadyCleared
            ? prev.clearedSponsorWaves
            : [...prev.clearedSponsorWaves, waveId],
          collectedCoinIds: alreadyCollected
            ? prev.collectedCoinIds
            : [...prev.collectedCoinIds, coinKey],
          coins: alreadyCollected ? prev.coins : prev.coins + coinReward,
        };
        return evaluateAchievements(next);
      });
    },
    [evaluateAchievements]
  );

  const clearAllSponsorWaves = useCallback(() => {
    setState((prev) => {
      const newWaves = SPONSOR_WAVE_IDS.filter(
        (w) => !prev.clearedSponsorWaves.includes(w)
      );
      if (newWaves.length === 0) return prev;

      return {
        ...prev,
        clearedSponsorWaves: [...prev.clearedSponsorWaves, ...newWaves],
      };
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setState((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  }, []);

  const toggleCrt = useCallback(() => {
    setState((prev) => ({ ...prev, crtEnabled: !prev.crtEnabled }));
  }, []);

  const spendCoins = useCallback((amount: number): boolean => {
    if (amount <= 0) return true;
    let spent = false;
    setState((prev) => {
      if (prev.coins < amount) return prev;
      spent = true;
      return { ...prev, coins: prev.coins - amount };
    });
    if (spent) {
      playSfxRef.current("coin");
    }
    return spent;
  }, []);

  const selectOrUnlockTheme = useCallback((id: ArcadeThemeId): boolean => {
    const def = ARCADE_THEMES.find((t) => t.id === id);
    if (!def) return false;
    let success = false;
    setState((prev) => {
      if (prev.unlockedThemes.includes(id)) {
        success = true;
        return { ...prev, theme: id };
      }
      if (prev.coins < def.cost) return prev;
      success = true;
      return {
        ...prev,
        coins: prev.coins - def.cost,
        unlockedThemes: [...prev.unlockedThemes, id],
        theme: id,
      };
    });
    if (success) {
      playSfxRef.current("powerup");
    }
    return success;
  }, []);

  const toggleSavedEvent = useCallback(
    (eventId: string) => {
      setState((prev) => {
        const exists = prev.savedEventIds.includes(eventId);
        const savedEventIds = exists
          ? prev.savedEventIds.filter((id) => id !== eventId)
          : [...prev.savedEventIds, eventId];
        return evaluateAchievements({ ...prev, savedEventIds });
      });
      playSfxRef.current("blip");
    },
    [evaluateAchievements]
  );

  const unlockKonami = useCallback((): boolean => {
    let triggeredNow = false;
    setState((prev) => {
      if (prev.konamiUnlocked) return prev;
      triggeredNow = true;
      const next: PlayerState = {
        ...prev,
        konamiUnlocked: true,
      };
      return evaluateAchievements(next);
    });
    if (triggeredNow) {
      playSfxRef.current("powerup");
    }
    return triggeredNow;
  }, [evaluateAchievements]);

  const dismissAchievement = useCallback(() => {
    setAchievementQueue((q) => q.slice(1));
  }, []);

  // Auto-dismiss achievement toast after 4.2s
  const recentAchievement = achievementQueue[0] ?? null;
  useEffect(() => {
    if (!recentAchievement) return;
    const t = window.setTimeout(() => {
      dismissAchievement();
    }, 4200);
    return () => clearTimeout(t);
  }, [recentAchievement, dismissAchievement]);

  // Keep sound off if user never enabled it
  useEffect(() => {
    if (!hydrated) return;
    setSoundEnabled(state.soundEnabled);
  }, [hydrated, state.soundEnabled, setSoundEnabled]);

  return (
    <PlayerContext.Provider
      value={{
        state,
        hydrated,
        isProfileOpen,
        setProfileOpen,
        recentAchievement,
        dismissAchievement,
        selectAvatar,
        confirmInitialAvatar,
        unlockAvatar,
        collectCoin,
        spendCoins,
        hasCollectedCoin,
        visitWorld,
        discoverGhost,
        clearSponsorWave,
        clearAllSponsorWaves,
        toggleReducedMotion,
        toggleCrt,
        selectOrUnlockTheme,
        toggleSavedEvent,
        unlockKonami,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
