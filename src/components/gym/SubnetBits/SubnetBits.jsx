import { useMemo, useState } from "react";
import style from "./SubnetBits.module.css";

/**
 * SubnetBits — die 32 Bits einer IPv4-Adresse, aufgeteilt in Netz und Host.
 *
 * Der Schieberegler verschiebt die Grenze (das CIDR-Präfix). Alles andere —
 * Subnetzmaske, Anzahl Hosts, Netzwerk- und Broadcastadresse — ergibt sich
 * daraus und wird direkt mitgerechnet.
 */

const DEFAULT_IP = [192, 168, 1, 37];
const POSITIONS = Array.from({ length: 32 }, (_, i) => i);

function toBits(octet) {
  return octet.toString(2).padStart(8, "0").split("");
}

function maskOctets(prefix) {
  return [0, 1, 2, 3].map((i) => {
    const bits = Math.min(8, Math.max(0, prefix - i * 8));
    return bits === 0 ? 0 : (256 - 2 ** (8 - bits)) & 255;
  });
}

function applyMask(ip, mask, invert) {
  return ip.map((o, i) => (invert ? o | (~mask[i] & 255) : o & mask[i]));
}

export default function SubnetBits({ ip = DEFAULT_IP }) {
  const [prefix, setPrefix] = useState(24);

  const data = useMemo(() => {
    const mask = maskOctets(prefix);
    const hostBits = 32 - prefix;
    const hosts = hostBits >= 2 ? 2 ** hostBits - 2 : 0;
    return {
      mask,
      hostBits,
      hosts,
      network: applyMask(ip, mask, false),
      broadcast: applyMask(ip, mask, true),
    };
  }, [ip, prefix]);

  const bits = ip.flatMap((o) => toBits(o));

  return (
    <div className={style.wrap}>
      <div className={style.bits}>
        {POSITIONS.map((pos) => (
          <span
            key={pos}
            className={`${style.bit} ${
              pos < prefix ? style.net : style.host
            } ${pos === prefix ? style.border : ""} ${
              pos > 0 && pos % 8 === 0 ? style.octet : ""
            }`}
          >
            {bits[pos]}
          </span>
        ))}
      </div>

      <div className={style.scale}>
        <span className={style.netLabel} style={{ flex: prefix }}>
          Netzanteil · {prefix} Bit
        </span>
        <span className={style.hostLabel} style={{ flex: 32 - prefix }}>
          Hostanteil · {data.hostBits} Bit
        </span>
      </div>

      <label className={style.control}>
        <span className={style.controlLabel}>Präfix</span>
        <input
          type="range"
          min="8"
          max="30"
          value={prefix}
          onChange={(ev) => setPrefix(Number(ev.target.value))}
          className={style.slider}
          aria-label="CIDR-Präfix"
        />
        <output className={style.cidr}>/{prefix}</output>
      </label>

      <dl className={style.facts}>
        <div>
          <dt>Adresse</dt>
          <dd>
            {ip.join(".")}/{prefix}
          </dd>
        </div>
        <div>
          <dt>Subnetzmaske</dt>
          <dd>{data.mask.join(".")}</dd>
        </div>
        <div>
          <dt>Netzwerkadresse</dt>
          <dd>{data.network.join(".")}</dd>
        </div>
        <div>
          <dt>Broadcast</dt>
          <dd>{data.broadcast.join(".")}</dd>
        </div>
        <div>
          <dt>Nutzbare Hosts</dt>
          <dd>{data.hosts.toLocaleString("de-CH")}</dd>
        </div>
      </dl>
    </div>
  );
}
