import { Link } from "react-router-dom";
import Biit from "@/components/gym/Biit/Biit";

/**
 * Platzhalter für Kapitel, die erst in der Übersicht existieren.
 * Sobald das richtige Kapitel geschrieben ist, wird die Route ersetzt.
 */
export default function SvgWip({
  title = "Dieses Kapitel entsteht noch",
  worldId = "vektoria",
  worldName = "Vektoria",
}) {
  return (
    <>
      <div className="page-header">
        <h1>{title}</h1>
      </div>

      <section>
        <Biit value="1" />
        <p>
          Biit ist schon unterwegs, aber dieser Ort in {worldName} wird gerade
          noch gebaut. Schau bald wieder vorbei!
        </p>
        <p>
          <Link to={`/fms/binaria/${worldId}`}>
            ← Zurück zur Karte von {worldName}
          </Link>
        </p>
      </section>
    </>
  );
}
