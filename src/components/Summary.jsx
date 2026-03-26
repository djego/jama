import { useRef } from 'react'
import { fmt, initials } from '../state/useJama'

export default function Summary({ result, tipPct, tipFixed, tipPctEquiv, onTipPct, onTipFixed }) {
  const fixedRef = useRef()
  const CHIPS = [0, 5, 10, 15, 20]

  function handleFixedInput(e) {
    const val = parseFloat(e.target.value)
    onTipFixed(!isNaN(val) && val > 0 ? val : 0)
  }

  function handleChip(pct) {
    if (fixedRef.current) fixedRef.current.value = ''
    onTipPct(pct)
  }

  if (!result) return null

  return (
    <div className="card">
      <div className="section-label">Cuenta final</div>

      {/* Tip chips */}
      <div className="tip-row">
        <span className="tip-label">Propina:</span>
        <div className="tip-chips">
          {CHIPS.map(pct => (
            <button
              key={pct}
              className={`tip-chip${tipPct === pct && tipFixed === 0 ? ' active' : ''}`}
              onClick={() => handleChip(pct)}
            >
              {pct === 0 ? 'Sin propina' : `${pct}%`}
            </button>
          ))}
        </div>
      </div>

      {/* Fixed tip input */}
      <div className="tip-row" style={{ marginBottom: 18 }}>
        <span className="tip-label">Monto fijo:</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.85rem', flexShrink: 0 }}>S/.</span>
          <input
            ref={fixedRef}
            type="number"
            min="0"
            step="0.50"
            placeholder="0.00"
            inputMode="decimal"
            defaultValue={tipFixed > 0 ? tipFixed : ''}
            onChange={handleFixedInput}
            style={{ flex: 1, maxWidth: 120 }}
          />
          {tipPctEquiv && (
            <span style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>≈ {tipPctEquiv}%</span>
          )}
        </div>
      </div>

      {/* Grand total */}
      <div className="grand-total-block">
        <div className="gl">Total de la mesa</div>
        <div className="ga">{fmt(result.grand)}</div>
      </div>

      {/* Rows */}
      <div className="summary-list">
        {result.noOnePays
          ? <p className="no-items" style={{ textAlign: 'center', padding: '12px 0' }}>Todos son agasajados — nadie paga</p>
          : result.rows.map(({ person, total, detail, isHonored }) => (
            <div className={`srow anim${isHonored ? ' shonored' : ''}`} key={person.id}>
              <div className="savatar">{initials(person.name)}</div>
              <div className="sinfo">
                <div className="sname">
                  {person.name}
                  {isHonored && <span className="honored-pill" style={{ marginLeft: 6 }}>Agasajado</span>}
                </div>
                <div className="sdetail">{detail}</div>
              </div>
              <div className="stotal">{isHonored ? fmt(0) : fmt(total)}</div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
