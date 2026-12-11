import { useState } from "react";
import style from "./VlanDiagram.module.css";

/**
 * VlanDiagram — ein physischer Switch, drei logisch getrennte Netze.
 *
 * Beim Auswählen eines VLANs wird sichtbar, welche Geräte miteinander
 * reden dürfen — und welche nicht.
 */

const VLANS = [
  {
    id: 10,
    name: "Intern",
    color: "var(--color-green)",
    devices: ["PC Büro", "Drucker", "NAS"],
    note: "Volle Rechte im Heim- bzw. Firmennetz.",
  },
  {
    id: 20,
    name: "IoT",
    color: "var(--color-yellow)",
    devices: ["Smart-TV", "Lampen", "Kamera"],
    note: "Nur Internet — kein Zugriff auf interne Geräte.",
  },
  {
    id: 30,
    name: "Gäste",
    color: "var(--color-blue)",
    devices: ["Gast-Handy", "Gast-Laptop"],
    note: "Isoliert, auch untereinander meist getrennt.",
  },
];

export default function VlanDiagram() {
  const [active, setActive] = useState(null);

  return (
    <div className={style.wrap}>
      <div className={style.switchBar}>
        <span>Ein physischer Switch</span>
      </div>

      <div className={style.vlans}>
        {VLANS.map((vlan) => {
          const dimmed = active != null && active !== vlan.id;
          return (
            <button
              type="button"
              key={vlan.id}
              className={`${style.vlan} ${dimmed ? style.dim : ""}`}
              style={{ "--vlan": vlan.color }}
              onClick={() => setActive(active === vlan.id ? null : vlan.id)}
              aria-pressed={active === vlan.id}
            >
              <span className={style.tag}>VLAN {vlan.id}</span>
              <span className={style.name}>{vlan.name}</span>
              <ul className={style.devices}>
                {vlan.devices.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <span className={style.note}>{vlan.note}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
