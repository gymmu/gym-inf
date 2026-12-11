import Biit from "@components/gym/Biit/Biit";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { binariaYears } from "@/data/binaria";
import style from "./Map.module.css";
import { blobPath, serpentineLayout, smoothPath } from "./mapUtils";
import { CHAPTER_STATE_LABEL, useBinariaProgress } from "./useBinariaProgress";
import { MAX_STARS, starString, useBinariaStars } from "./useBinariaStars";

const LEVEL_MAP_WIDTH = 1000;
const LEVEL_MAP_HEIGHT = 520;

const TYPE_LABEL = {
  boss: "Boss-Level",
  miniboss: "Zwischenboss",
  quiz: "Quiz",
  exercise: "Übung",
};

const STATE_ICON = {
  new: "·",
  visited: "👣",
  learning: "🔨",
  done: "⭐",
};

/** Erstes noch nicht abgeschlossenes Kapitel eines Levels (sonst das erste). */
function getNextChapter(level, getChapterState) {
  return (
    level.chapters.find((c) => getChapterState(c) !== "done") ||
    level.chapters[0]
  );
}

export default function LevelMap({ world }) {
  const { getLevelState, getChapterState, getWorldState } =
    useBinariaProgress();
  const { getLevelStars, isLevelDone, getWorldStars, getOpenLevelId } =
    useBinariaStars();
  const [selectedId, setSelectedId] = useState(null);

  const positions = useMemo(
    () =>
      serpentineLayout(
        world.levels.length,
        LEVEL_MAP_WIDTH,
        LEVEL_MAP_HEIGHT,
        world.levels.length > 6 ? 4 : 3,
      ),
    [world],
  );

  const pathD = useMemo(
    () => smoothPath(positions.map((p) => [p.x, p.y])),
    [positions],
  );

  const yearLabel = useMemo(
    () => binariaYears.find((y) => y.id === world.year)?.label || "",
    [world.year],
  );

  const terrain = useMemo(
    () =>
      positions.map((p, i) =>
        blobPath(p.x, p.y, 78 + (i % 3) * 12, i * 2.1 + 1, 9),
      ),
    [positions],
  );

  const worldState = getWorldState(world);
  const worldStars = getWorldStars(world);
  // Level, in dem Biit ohne eigene Auswahl steht: das erste offene Level.
  const openLevelId = getOpenLevelId(world);
  const selected =
    world.levels.find((l) => l.id === selectedId) ||
    world.levels.find((l) => l.id === openLevelId);
  // Biit reist immer zum ausgewählten Level.
  const biitLevelId = selected?.id;
  const selectedStars = selected ? getLevelStars(world.id, selected.id) : 0;

  return (
    <div className={style.mapWrapper}>
      <div
        className={style.worldHeader}
        style={{ "--node-accent": world.accent }}
      >
        <Link to="/fms/binaria" className={style.backLink}>
          ← Karte von Binaria
        </Link>
        <h2 className={style.worldTitle}>
          <span aria-hidden="true">{world.icon}</span> {world.name}
        </h2>
        <p className={style.worldSubtitle}>
          {world.subtitle}
          {yearLabel ? ` · ${yearLabel}` : ""}
        </p>
        <p className={style.worldDescription}>{world.description}</p>
        <div className={style.worldStats}>
          <span className={style.progressBar}>
            <span
              className={style.progressFill}
              style={{
                width: `${worldState.percent}%`,
                background: world.accent,
              }}
            />
          </span>
          <span className={style.nodeMeta}>
            {worldState.done}/{worldState.chapters} Kapitel verstanden ·{" "}
            {worldState.percent}% · ⭐ {worldStars.earned}/{worldStars.max}
          </span>
        </div>
      </div>

      <div
        className={style.map}
        style={{ aspectRatio: `${LEVEL_MAP_WIDTH} / ${LEVEL_MAP_HEIGHT}` }}
      >
        <svg
          className={style.canvas}
          viewBox={`0 0 ${LEVEL_MAP_WIDTH} ${LEVEL_MAP_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Levelkarte von ${world.name}`}
        >
          <defs>
            <radialGradient id="level-ground" cx="50%" cy="40%" r="80%">
              <stop offset="0%" stopColor="#3c3836" />
              <stop offset="100%" stopColor="#1d2021" />
            </radialGradient>
          </defs>
          <rect
            width={LEVEL_MAP_WIDTH}
            height={LEVEL_MAP_HEIGHT}
            fill="url(#level-ground)"
          />

          {terrain.map((d, i) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: statische Deko
              key={i}
              d={d}
              className={style.island}
              style={{ fill: world.accent, opacity: 0.16 }}
            />
          ))}

          <path d={pathD} className={style.routeShadow} />
          <path d={pathD} className={style.route} />
        </svg>

        {world.levels.map((level, index) => {
          const state = getLevelState(level);
          const pos = positions[index];
          const isCurrent = level.id === openLevelId;
          const isSelected = selected?.id === level.id;
          const hasBiit = level.id === biitLevelId;
          const stars = getLevelStars(world.id, level.id);
          const done = stars > 0;
          const nextChapter = getNextChapter(level, getChapterState);
          return (
            <div
              key={level.id}
              className={`${style.levelNodeWrap} ${isSelected ? style.selectedWrap : ""}`}
              style={{
                left: `${(pos.x / LEVEL_MAP_WIDTH) * 100}%`,
                top: `${(pos.y / LEVEL_MAP_HEIGHT) * 100}%`,
                "--node-accent": world.accent,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedId(level.id)}
                className={`${style.node} ${style.levelNode} ${isCurrent ? style.current : ""} ${isSelected ? style.selected : ""}`}
                aria-label={`Level ${index + 1}: ${level.name}${done ? ` — ${stars} von ${MAX_STARS} Sternen` : ""}`}
              >
                {hasBiit && (
                  <span className={style.biitMarker}>
                    <Biit variant="small" size={100} animate />
                  </span>
                )}
                <span
                  className={`${style.nodeIcon} ${level.type ? style[level.type] || "" : ""}`}
                  data-status={done ? "done" : state.status}
                >
                  {level.icon}
                </span>
                <span className={style.levelLabel}>
                  <span className={style.levelNumber}>
                    {world.levels.length > 1 ? `Level ${index + 1}` : "Level"}
                    {level.type ? ` · ${TYPE_LABEL[level.type]}` : ""}
                  </span>
                  <strong>{level.name}</strong>
                  <span className={style.stars} data-done={done}>
                    {starString(stars)}
                  </span>
                </span>
              </button>
              {isSelected && nextChapter && (
                <Link
                  to={nextChapter.path}
                  className={style.playButton}
                  title={nextChapter.title}
                >
                  ▶ spielen
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {selected && (
        <div
          className={style.levelPanel}
          style={{ "--node-accent": world.accent }}
        >
          <h3 className={style.levelPanelTitle}>
            <span aria-hidden="true">{selected.icon}</span> {selected.name}
            {selected.type && (
              <span className={style.badge}>{TYPE_LABEL[selected.type]}</span>
            )}
          </h3>
          <p className={style.stars} data-done={selectedStars > 0}>
            {starString(selectedStars)} — {selectedStars} von {MAX_STARS}{" "}
            Sternen
          </p>
          <ul className={style.chapterList}>
            {selected.chapters.map((chapter) => {
              const chapterState = getChapterState(chapter);
              return (
                <li key={chapter.path}>
                  <Link to={chapter.path} className={style.chapterLink}>
                    <span
                      className={style.chapterState}
                      data-state={chapterState}
                      title={CHAPTER_STATE_LABEL[chapterState]}
                    >
                      {STATE_ICON[chapterState]}
                    </span>
                    <span>{chapter.title}</span>
                    <span className={style.chapterGo}>spielen →</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className={style.quizHint}>
            {isLevelDone(world.id, selected.id)
              ? "✅ Level abgeschlossen. Ein weiterer Versuch kann dir mehr Sterne bringen — dein bestes Ergebnis bleibt erhalten."
              : "Am Ende des Levels wartet ein kurzes Quiz. Löst du es, gilt das Level als abgeschlossen — je nach Ergebnis mit 1 bis 3 Sternen."}
          </p>
          <Link
            to={`/fms/binaria/${world.id}/${selected.id}/quiz`}
            className={style.quizButton}
          >
            🧪 Level-Quiz starten
          </Link>
        </div>
      )}
    </div>
  );
}
