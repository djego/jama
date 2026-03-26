import { useState } from 'react'
import { useJama } from './state/useJama'
import SharedItems from './components/SharedItems'
import PeopleList from './components/PeopleList'
import Summary from './components/Summary'

export default function App() {
  const jama = useJama()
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

  // Recalculate when tip changes and summary is visible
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

      <SharedItems
        items={jama.sharedItems}
        onAdd={withRecalc(jama.addSharedItem)}
        onRemove={withRecalc(jama.removeSharedItem)}
      />

      <PeopleList
        people={jama.people}
        honoredId={jama.honoredId}
        onAdd={withRecalc(jama.addPerson)}
        onRemove={withRecalc(jama.removePerson)}
        onToggleHonored={withRecalc(jama.toggleHonored)}
        onAddItem={withRecalc(jama.addPersonItem)}
        onRemoveItem={withRecalc(jama.removePersonItem)}
      />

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

      {jama.people.length > 0 && jama.hasContent && !result && (
        <div className="fab">
          <div className="fab-inner">
            <button onClick={handleCalculate}>Ver cómo nos toca pagar</button>
          </div>
        </div>
      )}
    </div>
  )
}
