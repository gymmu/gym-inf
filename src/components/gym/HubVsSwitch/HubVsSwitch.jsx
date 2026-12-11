import { useEffect, useState } from "react";
import style from "./HubVsSwitch.module.css";

/**
 * HubVsSwitch — ein Paket von A nach C, einmal über Hub, einmal über Switch.
 *
 * Hub: Das Paket geht an alle Ports (B und D verwerfen es).
 * Switch: Das Paket geht nur an den Port von C.
 */

const HOSTS = [
  { id: "A", x: 40 },
  { id: "B", x: 140 },
  { id: "C", x: 240 },
  { id: "D", x: 340 },
];

const BOX_Y = 150;
const NODE_Y = 40;

function Diagram({ kind, step }) {
  const hub = kind === "hub";
  const targets = hub ? ["B", "C", "D"] : ["C"];

  return (
    <svg
      viewBox="0 0 380 200"
      className={style.svg}
      role="img"
      aria-label={
        hub
          ? "Hub sendet das Paket an alle angeschlossenen Geräte"
          : "Switch sendet das Paket nur an das Zielgerät"
      }
    >
      <title>{hub ? "Hub" : "Switch"}</title>

      {/* Gerät in der Mitte */}
      <rect
        x="20"
        y={BOX_Y - 22}
        width="340"
        height="34"
        rx="6"
        className={hub ? style.hubBox : style.switchBox}
      />
      <text x="190" y={BOX_Y} className={style.boxLabel}>
        {hub ? "HUB" : "SWITCH"}
      </text>

      {/* Leitungen */}
      {HOSTS.map((h) => (
        <line
          key={`l-${h.id}`}
          x1={h.x}
          y1={NODE_Y + 18}
          x2={h.x}
          y2={BOX_Y - 22}
          className={style.wire}
        />
      ))}

      {/* Aktive Pfade */}
      {step >= 1 && (
        <line
          x1={HOSTS[0].x}
          y1={NODE_Y + 18}
          x2={HOSTS[0].x}
          y2={BOX_Y - 22}
          className={style.wireSend}
        />
      )}
      {step >= 2 &&
        HOSTS.filter((h) => targets.includes(h.id)).map((h) => (
          <line
            key={`a-${h.id}`}
            x1={h.x}
            y1={BOX_Y - 22}
            x2={h.x}
            y2={NODE_Y + 18}
            className={h.id === "C" ? style.wireTarget : style.wireWaste}
          />
        ))}

      {/* Geräte */}
      {HOSTS.map((h) => {
        const sender = h.id === "A";
        const target = h.id === "C";
        const wasted = step >= 2 && hub && !sender && !target;
        return (
          <g key={h.id}>
            <rect
              x={h.x - 22}
              y={NODE_Y - 18}
              width="44"
              height="36"
              rx="6"
              className={`${style.host} ${sender ? style.sender : ""} ${
                step >= 2 && target ? style.target : ""
              } ${wasted ? style.wasted : ""}`}
            />
            <text x={h.x} y={NODE_Y + 5} className={style.hostLabel}>
              {h.id}
            </text>
          </g>
        );
      })}

      <text x="190" y="192" className={style.caption}>
        {hub
          ? "Alle sehen das Paket — geteilte Bandbreite"
          : "Nur C sieht das Paket — volle Bandbreite"}
      </text>
    </svg>
  );
}

export default function HubVsSwitch() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % 3), 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={style.wrap}>
      <div className={style.panel}>
        <Diagram kind="hub" step={step} />
      </div>
      <div className={style.panel}>
        <Diagram kind="switch" step={step} />
      </div>
      <p className={style.legend}>
        A sendet an C — <span className={style.dotSend}>Senden</span>
        <span className={style.dotTarget}>Ziel</span>
        <span className={style.dotWaste}>unnötig mitgehört</span>
      </p>
    </div>
  );
}
