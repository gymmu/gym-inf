import style from "./ChapterHero.module.css";
import ChapterVideo from "./ChapterVideo";

/**
 * ChapterHero — Kopf eines Kapitels
 *
 * Nimmt bewusst nicht die ganze Höhe ein: Unten bleibt ein Streifen des
 * folgenden Inhalts sichtbar, damit klar ist, dass es weitergeht.
 *
 * @param {Object} props
 * @param {string} props.title — Kapiteltitel
 * @param {string} [props.kicker] — kleine Zeile über dem Titel (z.B. "Netzwerke 02")
 * @param {string} [props.lead] — kurzer Einstiegstext
 * @param {string} [props.videoId] — YouTube-ID des Erklärvideos
 * @param {string} [props.videoTitle] — Titel des Videos
 * @param {string[]} [props.topics] — Stichworte, die im Kapitel vorkommen
 */
export default function ChapterHero({
  title,
  kicker,
  lead,
  videoId,
  videoTitle,
  topics = [],
}) {
  return (
    <header className={`full-width content-grid ${style.hero}`}>
      <div className={style.inner}>
        <div className={style.text}>
          {kicker && <p className={style.kicker}>{kicker}</p>}
          <h1 className={style.title}>{title}</h1>
          {lead && <p className={style.lead}>{lead}</p>}
          {topics.length > 0 && (
            <ul className={style.topics}>
              {topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          )}
        </div>

        <div className={style.media}>
          <ChapterVideo videoId={videoId} title={videoTitle ?? title} />
        </div>
      </div>

      <div className={style.cue} aria-hidden="true">
        <span className={style.cueLine} />
      </div>
    </header>
  );
}
