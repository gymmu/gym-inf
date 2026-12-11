import { useState } from "react";
import style from "./PortForwarding.module.css";

/**
 * PortForwarding — eine Regel im Router, Schritt für Schritt.
 *
 * Ohne Regel wird die Anfrage von aussen verworfen, mit Regel landet sie
 * beim richtigen internen Gerät.
 */

const RULES = [
  { ext: "8080", host: "192.168.1.100", port: "80", service: "Webserver" },
  { ext: "2222", host: "192.168.1.100", port: "22", service: "SSH" },
  { ext: "25565", host: "192.168.1.50", port: "25565", service: "Minecraft" },
];

export default function PortForwarding() {
  const [active, setActive] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const rule = RULES[active];

  return (
    <div className={style.wrap}>
      <div className={style.flow}>
        <div className={style.node}>
          <span className={style.nodeTitle}>Client im Internet</span>
          <code className={style.code}>→ 84.72.10.5:{rule.ext}</code>
        </div>

        <div className={`${style.link} ${enabled ? style.pass : style.block}`}>
          <span className={style.linkLabel}>
            {enabled ? "weitergeleitet" : "verworfen"}
          </span>
        </div>

        <div className={style.node}>
          <span className={style.nodeTitle}>Router · NAT + Firewall</span>
          <code className={style.code}>
            {enabled
              ? `${rule.ext} → ${rule.host}:${rule.port}`
              : "keine Regel"}
          </code>
        </div>

        <div className={`${style.link} ${enabled ? style.pass : style.off}`} />

        <div className={`${style.node} ${enabled ? "" : style.dim}`}>
          <span className={style.nodeTitle}>{rule.service}</span>
          <code className={style.code}>
            {rule.host}:{rule.port}
          </code>
        </div>
      </div>

      <div className={style.controls}>
        <div className={style.tabs}>
          {RULES.map((r, i) => (
            <button
              key={r.ext}
              type="button"
              className={`${style.tab} ${i === active ? style.tabActive : ""}`}
              onClick={() => setActive(i)}
            >
              Port {r.ext}
            </button>
          ))}
        </div>
        <label className={style.toggle}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(ev) => setEnabled(ev.target.checked)}
          />
          Regel aktiv
        </label>
      </div>
    </div>
  );
}
