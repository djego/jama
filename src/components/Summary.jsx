import { useRef, useState } from "react";
import { fmt, initials } from "../state/useJama";

function buildShareText(result, tipPct, tipFixed) {
  const lines = ["🍽️ *Cuenta — Jama*", ""];
  lines.push(`*Total: ${fmt(result.grand)}*`);
  const pedido = result.grand - result.tipTotal - result.honoredTotal;
  lines.push(
    `_${result.honoredTotal > 0.001 ? "Pedido (sin aporte)" : "Pedido"}: ${fmt(pedido)}_`,
  );
  if (result.honoredTotal > 0.001) {
    lines.push(
      `_Aporte por ${result.honoredName}: ${fmt(result.honoredTotal)}_`,
    );
  }
  if (tipFixed > 0) {
    lines.push(`_Propina: S/. ${tipFixed.toFixed(2)}_`);
  } else if (tipPct > 0) {
    lines.push(`_Propina ${tipPct}%: ${fmt(result.tipTotal)}_`);
  }
  lines.push("");
  result.rows.forEach(({ person, total, isHonored }) => {
    if (isHonored) {
      lines.push(`🎉 ${person.name} → invitado/a`);
    } else {
      lines.push(`👤 ${person.name} → *${fmt(total)}*`);
    }
  });
  lines.push("", "_Calculado con Jama · jama.vercel.app_");
  return lines.join("\n");
}

export default function Summary({
  result,
  tipPct,
  tipFixed,
  tipPctEquiv,
  onTipPct,
  onTipFixed,
}) {
  const fixedRef = useRef();
  const [copied, setCopied] = useState(false);
  const CHIPS = [0, 5, 10, 15, 20];

  function handleFixedInput(e) {
    const val = parseFloat(e.target.value);
    onTipFixed(!isNaN(val) && val > 0 ? val : 0);
  }

  function handleChip(pct) {
    if (fixedRef.current) fixedRef.current.value = "";
    onTipPct(pct);
  }

  function handleShare() {
    const text = buildShareText(result, tipPct, tipFixed);
    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    } else {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(el);
      el.focus();
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (!result) return null;

  return (
    <div className="card">
      <div className="section-label">Cuenta final</div>

      <div className="tip-row">
        <span className="tip-label">Propina:</span>
        <div className="tip-chips">
          {CHIPS.map((pct) => (
            <button
              key={pct}
              className={`tip-chip${tipPct === pct && tipFixed === 0 ? " active" : ""}`}
              onClick={() => handleChip(pct)}
            >
              {pct === 0 ? "Sin propina" : `${pct}%`}
            </button>
          ))}
        </div>
      </div>

      <div className="tip-row" style={{ marginBottom: 18 }}>
        <span className="tip-label">Monto fijo:</span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flex: 1 }}>
          <span
            style={{
              color: "var(--muted)",
              fontSize: "0.85rem",
              flexShrink: 0,
            }}
          >
            S/.
          </span>
          <input
            ref={fixedRef}
            type="number"
            min="0"
            step="0.50"
            placeholder="0.00"
            inputMode="decimal"
            defaultValue={tipFixed > 0 ? tipFixed : ""}
            onChange={handleFixedInput}
            style={{ flex: 1, maxWidth: 120 }}
          />
          {tipPctEquiv && (
            <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
              ≈ {tipPctEquiv}%
            </span>
          )}
        </div>
      </div>

      <div className="grand-total-block">
        <div className="gl">Total de la mesa</div>
        <div className="ga">{fmt(result.grand)}</div>
      </div>

      <div className="summary-list">
        {result.noOnePays ? (
          <p
            className="no-items"
            style={{ textAlign: "center", padding: "12px 0" }}
          >
            Todos son agasajados — nadie paga
          </p>
        ) : (
          result.rows.map(({ person, total, detail, isHonored }) => (
            <div
              className={`srow anim${isHonored ? " shonored" : ""}`}
              key={person.id}
            >
              <div className="savatar">{initials(person.name)}</div>
              <div className="sinfo">
                <div className="sname">
                  {person.name}
                  {isHonored && (
                    <span className="honored-pill" style={{ marginLeft: 6 }}>
                      Agasajado
                    </span>
                  )}
                </div>
                <div className="sdetail">{detail}</div>
              </div>
              <div className="stotal">{isHonored ? fmt(0) : fmt(total)}</div>
            </div>
          ))
        )}
      </div>

      {!result.noOnePays && (
        <div className="totals-breakdown">
          <div className="totals-row">
            <span>
              {result.honoredTotal > 0.001 ? `Pedido (sin aporte)` : "Pedido"}
            </span>
            <span>
              {fmt(result.grand - result.tipTotal - result.honoredTotal)}
            </span>
          </div>
          {result.honoredTotal > 0.001 && (
            <div className="totals-row">
              <span>Aporte por {result.honoredName}</span>
              <span>{fmt(result.honoredTotal)}</span>
            </div>
          )}
          {result.tipTotal > 0.001 && (
            <div className="totals-row">
              <span>Propina</span>
              <span>{fmt(result.tipTotal)}</span>
            </div>
          )}
        </div>
      )}

      {!result.noOnePays && (
        <button
          onClick={handleShare}
          style={{
            marginTop: 16,
            width: "100%",
            background: copied ? "var(--green-bg)" : "var(--surface2)",
            color: copied ? "var(--green)" : "var(--text)",
            border: `1.5px solid ${copied ? "var(--green)" : "var(--border)"}`,
            borderRadius: 10,
            padding: "13px 0",
            fontSize: "0.92rem",
            fontWeight: 600,
            transition: "all 0.2s",
          }}
        >
          {copied ? "¡Copiado al portapapeles!" : "↑ Compartir cuenta"}
        </button>
      )}
    </div>
  );
}
