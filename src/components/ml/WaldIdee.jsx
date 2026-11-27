import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { mulberry32 } from "../neural/nn.js";
import {
  baueBaum,
  baumVorhersage,
  bootstrap,
  trainTestSplit,
} from "./algorithms.js";
import { ringDaten } from "./data.js";
import MiniPlot from "./MiniPlot.jsx";

/**
 * Einstieg in den Random Forest: Drei Bäume, die fast dieselben Daten sehen,
 * ziehen drei verschiedene Grenzen — erst ihre Mehrheit wird brauchbar.
 */
export default function WaldIdee() {
  const punkte = useMemo(() => ringDaten(90, 7), []);
  const { train } = useMemo(() => trainTestSplit(punkte, 0.3, 6), [punkte]);
  const [zeigeMehrheit, setZeigeMehrheit] = useState(false);

  // Drei Bäume auf je einer anderen Zufallsstichprobe derselben Daten.
  const baeume = useMemo(() => {
    return [3, 11, 29].map((seed, i) => {
      const stichprobe = bootstrap(train, mulberry32(seed));
      return {
        name: `Baum ${i + 1}`,
        stichprobe: stichprobe.filter(
          (p, j, arr) => arr.findIndex((q) => q.id === p.id) === j,
        ),
        baum: baueBaum(stichprobe, { maxTiefe: 4 }),
      };
    });
  }, [train]);

  const mehrheit = (p) => {
    let eins = 0;
    for (const b of baeume) eins += baumVorhersage(b.baum, p);
    return eins * 2 > baeume.length ? 1 : 0;
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Drei Bäume, drei Meinungen</p>
      <p className={styles.hinweis}>
        Alle drei Bäume unten wurden auf <em>fast</em> denselben Daten gebaut —
        jeder durfte nur eine zufällige Stichprobe sehen. Trotzdem sehen ihre
        Grenzen deutlich anders aus. Genau das ist gemeint, wenn man sagt, ein
        Baum sei <strong>wackelig</strong>.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${zeigeMehrheit ? styles.buttonActive : ""}`}
          onClick={() => setZeigeMehrheit((v) => !v)}
        >
          {zeigeMehrheit ? "Mehrheit ausblenden" : "Mehrheit abstimmen lassen"}
        </button>
      </div>

      <div className={styles.layoutGleich}>
        {baeume.map((b) => (
          <MiniPlot
            key={b.name}
            titel={b.name}
            punkte={b.stichprobe}
            vorhersage={(p) => baumVorhersage(b.baum, p)}
          />
        ))}
        {zeigeMehrheit ? (
          <MiniPlot
            titel="Mehrheit der drei"
            punkte={train}
            vorhersage={mehrheit}
            hervor
          />
        ) : null}
      </div>

      <p className={styles.note}>
        Jeder einzelne Baum liegt irgendwo daneben — aber jeder an einer anderen
        Stelle. Lässt man sie abstimmen, heben sich die Zufallsfehler
        gegenseitig auf und die Grenze wird ruhiger. Das ist die ganze Idee des{" "}
        <strong>Random Forest</strong>; mit 25 statt 3 Bäumen wird der Effekt
        noch deutlicher.
      </p>
    </div>
  );
}
