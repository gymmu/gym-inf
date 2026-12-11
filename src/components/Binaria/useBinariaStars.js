/**
 * Fortschritt in Binaria — Sterne statt Schlösser.
 *
 * Es ist **nichts gesperrt**: Alle Länder und Levels können jederzeit
 * besucht werden. Ein Level gilt als abgeschlossen, sobald das Level-Quiz
 * gelöst wurde. Je nach Ergebnis gibt es 1 bis 3 Sterne:
 *
 *   ⭐        — bestanden
 *   ⭐⭐      — gut
 *   ⭐⭐⭐    — (fast) alles richtig
 *
 * Gespeichert wird im localStorage unter `binaria-stars-v1`:
 *
 *   { "stars": { "byteburg:bitwald": 2, ... } }
 */

import { useCallback, useSyncExternalStore } from "react";
import { binariaWorlds } from "@/data/binaria";

const STORAGE_KEY = "binaria-stars-v1";
/** Alter Schlüssel aus der Zeit mit gesperrten Levels. */
const LEGACY_KEY = "binaria-levels-v1";

export const MAX_STARS = 3;

/** Schlüssel eines Levels: "<worldId>:<levelId>". */
export function levelKey(worldId, levelId) {
  return `${worldId}:${levelId}`;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (data && typeof data.stars === "object" && data.stars !== null) {
      return data.stars;
    }
    // Migration: früher bestandene Levels bekommen einen Stern.
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    const legacy = legacyRaw ? JSON.parse(legacyRaw) : null;
    if (Array.isArray(legacy?.passed)) {
      return Object.fromEntries(legacy.passed.map((key) => [key, 1]));
    }
    return {};
  } catch {
    return {};
  }
}

function persist(stars) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stars }));
  } catch {
    // localStorage nicht verfügbar — Fortschritt bleibt nur in dieser Sitzung.
  }
}

// --- Mini-Store (damit alle Karten sofort aktualisiert werden) -------------

let starsByLevel = typeof window === "undefined" ? {} : load();
const listeners = new Set();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return starsByLevel;
}

const EMPTY = {};
function getServerSnapshot() {
  return EMPTY;
}

function setStars(next) {
  starsByLevel = next;
  persist(next);
  emit();
}

// Fortschritt in anderen Tabs übernehmen
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      starsByLevel = load();
      emit();
    }
  });
}

// --- Hilfsfunktionen auf den Daten ----------------------------------------

function starsOf(stars, worldId, levelId) {
  return stars[levelKey(worldId, levelId)] || 0;
}

/** Das nächste Level nach `levelId` — in derselben oder der nächsten Welt. */
function nextLevelOf(worldId, levelId) {
  const wIndex = binariaWorlds.findIndex((w) => w.id === worldId);
  const world = binariaWorlds[wIndex];
  if (!world) return null;
  const index = world.levels.findIndex((l) => l.id === levelId);
  if (index < 0) return null;
  if (index + 1 < world.levels.length) {
    return { world, level: world.levels[index + 1] };
  }
  const nextWorld = binariaWorlds[wIndex + 1];
  if (!nextWorld) return null;
  return { world: nextWorld, level: nextWorld.levels[0] };
}

// --- Hook ------------------------------------------------------------------

export function useBinariaStars() {
  const stars = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  /** Sterne eines Levels (0 = noch nicht abgeschlossen). */
  const getLevelStars = useCallback(
    (worldId, levelId) => starsOf(stars, worldId, levelId),
    [stars],
  );

  /** Ein Level ist abgeschlossen, sobald sein Quiz gelöst wurde. */
  const isLevelDone = useCallback(
    (worldId, levelId) => starsOf(stars, worldId, levelId) > 0,
    [stars],
  );

  /** Sterne einer Welt: erreicht und maximal möglich. */
  const getWorldStars = useCallback(
    (world) => {
      const earned = world.levels.reduce(
        (sum, level) => sum + starsOf(stars, world.id, level.id),
        0,
      );
      const levelsDone = world.levels.filter(
        (level) => starsOf(stars, world.id, level.id) > 0,
      ).length;
      return {
        earned,
        max: world.levels.length * MAX_STARS,
        levelsDone,
        levels: world.levels.length,
      };
    },
    [stars],
  );

  /**
   * Trägt ein Quiz-Ergebnis ein. Das beste Ergebnis bleibt erhalten,
   * ein Level verliert seine Sterne also nicht durch einen zweiten Versuch.
   */
  const setLevelStars = useCallback((worldId, levelId, count) => {
    const key = levelKey(worldId, levelId);
    const value = Math.max(0, Math.min(MAX_STARS, Math.round(count)));
    if ((starsByLevel[key] || 0) >= value) return;
    setStars({ ...starsByLevel, [key]: value });
  }, []);

  /** Setzt ein einzelnes Level zurück (z. B. zum Üben). */
  const resetLevel = useCallback((worldId, levelId) => {
    const { [levelKey(worldId, levelId)]: _removed, ...rest } = starsByLevel;
    setStars(rest);
  }, []);

  /** Setzt den gesamten Fortschritt zurück. */
  const resetAllStars = useCallback(() => setStars({}), []);

  /** Erstes Level einer Welt, das noch keine Sterne hat. */
  const getOpenLevelId = useCallback(
    (world) => {
      const open = world.levels.find(
        (l) => starsOf(stars, world.id, l.id) === 0,
      );
      return open ? open.id : world.levels[world.levels.length - 1].id;
    },
    [stars],
  );

  const getNextLevel = useCallback(
    (worldId, levelId) => nextLevelOf(worldId, levelId),
    [],
  );

  return {
    stars,
    getLevelStars,
    isLevelDone,
    getWorldStars,
    setLevelStars,
    resetLevel,
    resetAllStars,
    getOpenLevelId,
    getNextLevel,
  };
}

/** Sterne als Text, z. B. "⭐⭐☆". */
export function starString(count) {
  return "⭐".repeat(count) + "☆".repeat(Math.max(0, MAX_STARS - count));
}
