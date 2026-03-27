import { useState } from 'react'
import { useJama, initials } from './state/useJama'
import Step1People from './components/Step1People'
import Step2Items from './components/Step2Items'
import Summary from './components/Summary'

export default function App() {
  const jama = useJama()
  const [step, setStep] = useState('people')
  const [result, setResult] = useState(null)

  function handleCalculate() {
    setResult(jama.calculate())
    setTimeout(() => document.getElementById('summary')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  function handleTipPct(pct) {
    jama.applyTipPct(pct)
    if (result) setResult(jama.calculate({ overrideTipPct: pct, overrideTipFixed: 0 }))
  }

  function handleTipFixed(amount) {
    jama.applyTipFixed(amount)
    if (result) setResult(jama.calculate({ overrideTipPct: 0, overrideTipFixed: amount }))
  }

  function withRecalc(fn) {
    return (...args) => {
      const val = fn(...args)
      setResult(null)
      return val
    }
  }

  return (
    <div className="max-w">
      <header>
        <h1><span>Jama</span></h1>
        <p>Divide la cuenta sin dramas</p>
      </header>

      <div className="step-indicator">
        <div className={`step-dot${step === 'people' ? ' active' : ''}`} />
        <div className="step-line" />
        <div className={`step-dot${step === 'items' ? ' active' : ''}`} />
      </div>

      {step === 'people' ? (
        <Step1People
          people={jama.people}
          honoredId={jama.honoredId}
          onAdd={jama.addPerson}
          onRemove={jama.removePerson}
          onToggleHonored={jama.toggleHonored}
        />
      ) : (
        <>
          <div className="step-back">
            <button className="btn-back" onClick={() => { setStep('people'); setResult(null) }}>
              ← Cambiar personas
            </button>
            <div className="people-mini">
              {jama.people.map(p => (
                <span
                  key={p.id}
                  className={`avatar-mini${jama.honoredId === p.id ? ' honored' : ''}`}
                  title={p.name}
                >
                  {initials(p.name)}
                </span>
              ))}
            </div>
          </div>
          <Step2Items
            items={jama.items}
            people={jama.people}
            honoredId={jama.honoredId}
            onAdd={withRecalc(jama.addItem)}
            onRemove={withRecalc(jama.removeItem)}
          />
        </>
      )}

      {result && (
        <div id="summary">
          <Summary
            result={result}
            tipPct={jama.tipPct}
            tipFixed={jama.tipFixed}
            tipPctEquiv={jama.tipPctEquiv}
            onTipPct={handleTipPct}
            onTipFixed={handleTipFixed}
          />
        </div>
      )}

      {step === 'people' && jama.people.length > 0 && (
        <div className="fab">
          <div className="fab-inner">
            <button onClick={() => setStep('items')}>Agregar pedidos →</button>
          </div>
        </div>
      )}

      {step === 'items' && jama.hasContent && !result && (
        <div className="fab">
          <div className="fab-inner">
            <button onClick={handleCalculate}>Ver cómo nos toca pagar</button>
          </div>
        </div>
      )}
    </div>
  )
}
