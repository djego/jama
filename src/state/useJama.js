import { useState, useRef } from 'react'

export const fmt = n => 'S/. ' + n.toFixed(2)
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const initials = name => name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'
export const personTotal = p => p.items.reduce((s, it) => s + it.price, 0)

export function useJama() {
  const nextId = useRef(1)
  const uid = () => nextId.current++

  const [sharedItems, setSharedItems] = useState([])
  const [people, setPeople] = useState([])
  const [honoredId, setHonoredId] = useState(null)
  const [tipPct, setTipPct] = useState(0)
  const [tipFixed, setTipFixed] = useState(0)

  // Shared items
  function addSharedItem(name, price) {
    setSharedItems(prev => [...prev, { id: uid(), name: name || 'Platillo', price }])
  }
  function removeSharedItem(id) {
    setSharedItems(prev => prev.filter(it => it.id !== id))
  }

  // People
  function addPerson(name) {
    if (!name.trim()) return false
    if (people.find(p => p.name.toLowerCase() === name.toLowerCase())) return false
    setPeople(prev => [...prev, { id: uid(), name: name.trim(), items: [] }])
    return true
  }
  function removePerson(id) {
    setPeople(prev => prev.filter(p => p.id !== id))
    if (honoredId === id) setHonoredId(null)
  }
  function toggleHonored(id) {
    setHonoredId(prev => prev === id ? null : id)
  }

  // Person items
  function addPersonItem(personId, name, price) {
    setPeople(prev => prev.map(p =>
      p.id === personId
        ? { ...p, items: [...p.items, { id: uid(), name: name || 'Consumo', price }] }
        : p
    ))
  }
  function removePersonItem(personId, itemId) {
    setPeople(prev => prev.map(p =>
      p.id === personId
        ? { ...p, items: p.items.filter(it => it.id !== itemId) }
        : p
    ))
  }

  // Tip
  function applyTipPct(pct) {
    setTipPct(pct)
    setTipFixed(0)
  }
  function applyTipFixed(amount) {
    setTipFixed(amount > 0 ? amount : 0)
    setTipPct(0)
  }

  // Calculation — acepta overrides para evitar leer estado desactualizado
  function calculate({ overrideTipPct, overrideTipFixed } = {}) {
    const activeTipPct   = overrideTipPct   ?? tipPct
    const activeTipFixed = overrideTipFixed ?? tipFixed

    const honored = people.find(p => p.id === honoredId)
    const payers  = people.filter(p => p.id !== honoredId)
    const n       = payers.length

    const sharedTotal    = sharedItems.reduce((s, it) => s + it.price, 0)
    const honoredIndiv   = honored ? personTotal(honored) : 0
    const grandBeforeTip = sharedTotal + people.reduce((s, p) => s + personTotal(p), 0)
    const tipAmt         = activeTipFixed > 0 ? activeTipFixed : grandBeforeTip * (activeTipPct / 100)
    const grand          = grandBeforeTip + tipAmt

    const sharedPerPayer  = n > 0 ? sharedTotal / n : 0
    const honoredPerPayer = n > 0 ? honoredIndiv / n : 0
    const tipPerPayer     = n > 0 ? tipAmt / n : 0

    const rows = []

    if (honored) {
      const parts = []
      if (sharedTotal   > 0) parts.push(`compartido lo cubren los demás`)
      if (honoredIndiv  > 0) parts.push(`individual (${fmt(honoredIndiv)}) se reparte entre ${n} persona${n !== 1 ? 's' : ''}`)
      rows.push({ person: honored, total: 0, detail: parts.join(' · ') || 'Sin consumo', isHonored: true })
    }

    payers.forEach(p => {
      const own   = personTotal(p)
      const total = own + sharedPerPayer + honoredPerPayer + tipPerPayer
      const parts = []
      if (sharedPerPayer  > 0) parts.push(`compartido: ${fmt(sharedPerPayer)}`)
      if (own             > 0) parts.push(`individual: ${fmt(own)}`)
      if (honoredPerPayer > 0) parts.push(`agasajado: ${fmt(honoredPerPayer)}`)
      if (tipPerPayer     > 0) parts.push(`propina: ${fmt(tipPerPayer)}`)
      rows.push({ person: p, total, detail: parts.join(' + ') || 'Sin consumo', isHonored: false })
    })

    return { grand, rows, noOnePays: n === 0 && people.length > 0 }
  }

  const hasContent = sharedItems.length > 0 || people.some(p => p.items.length > 0)
  const tipPctEquiv = tipFixed > 0 && (sharedItems.reduce((s,it)=>s+it.price,0) + people.reduce((s,p)=>s+personTotal(p),0)) > 0
    ? (tipFixed / (sharedItems.reduce((s,it)=>s+it.price,0) + people.reduce((s,p)=>s+personTotal(p),0)) * 100).toFixed(1)
    : null

  return {
    sharedItems, people, honoredId, tipPct, tipFixed, tipPctEquiv,
    hasContent,
    addSharedItem, removeSharedItem,
    addPerson, removePerson, toggleHonored,
    addPersonItem, removePersonItem,
    applyTipPct, applyTipFixed,
    calculate,
  }
}
