import { useState, useRef } from 'react'

export const fmt = n => 'S/. ' + n.toFixed(2)
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const initials = name => name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'

export function useJama() {
  const nextId = useRef(1)
  const uid = () => nextId.current++

  const [people, setPeople] = useState([])
  // items: { id, name, price, participantIds: number[] | null }
  // null = se divide entre todos los pagadores
  // [id]  = individual de esa persona
  // [id1, id2] = subgrupo
  const [items, setItems] = useState([])
  const [honoredId, setHonoredId] = useState(null)
  const [tipPct, setTipPct] = useState(0)
  const [tipFixed, setTipFixed] = useState(0)

  // People
  function addPerson(name) {
    if (!name.trim()) return false
    if (people.find(p => p.name.toLowerCase() === name.toLowerCase())) return false
    setPeople(prev => [...prev, { id: uid(), name: name.trim() }])
    return true
  }
  function removePerson(id) {
    setPeople(prev => prev.filter(p => p.id !== id))
    if (honoredId === id) setHonoredId(null)
  }
  function toggleHonored(id) {
    setHonoredId(prev => prev === id ? null : id)
  }

  // Items
  function addItem(name, price, participantIds = null) {
    setItems(prev => [...prev, {
      id: uid(),
      name: name || 'Pedido',
      price,
      participantIds: participantIds?.length ? participantIds : null,
    }])
  }
  function removeItem(id) {
    setItems(prev => prev.filter(it => it.id !== id))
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

  // Calculation
  function calculate({ overrideTipPct, overrideTipFixed } = {}) {
    const activeTipPct   = overrideTipPct   ?? tipPct
    const activeTipFixed = overrideTipFixed ?? tipFixed

    const honored = people.find(p => p.id === honoredId)
    const payers  = people.filter(p => p.id !== honoredId)
    const n       = payers.length

    const grandBeforeTip = items.reduce((s, it) => s + it.price, 0)
    const tipAmt         = activeTipFixed > 0 ? activeTipFixed : grandBeforeTip * (activeTipPct / 100)
    const grand          = grandBeforeTip + tipAmt
    const tipPerPayer    = n > 0 ? tipAmt / n : 0

    const owedByPerson = {}
    payers.forEach(p => { owedByPerson[p.id] = 0 })

    items.forEach(item => {
      let eligible
      if (!item.participantIds) {
        // Todos → todos los pagadores
        eligible = payers
      } else {
        // Subgrupo → solo los pagadores que están en la lista
        eligible = payers.filter(p => item.participantIds.includes(p.id))
        // Si solo el agasajado estaba en participantIds, todos los pagadores cubren
        if (eligible.length === 0 && payers.length > 0) {
          eligible = payers
        }
      }
      const count = eligible.length
      if (count === 0) return
      eligible.forEach(p => { owedByPerson[p.id] += item.price / count })
    })

    const rows = []

    if (honored) {
      rows.push({
        person: honored,
        total: 0,
        detail: 'No paga — cubierto por los demás',
        isHonored: true,
      })
    }

    payers.forEach(p => {
      const pedidos = owedByPerson[p.id]
      const total   = pedidos + tipPerPayer
      const parts   = []
      if (pedidos    > 0) parts.push(`pedidos: ${fmt(pedidos)}`)
      if (tipPerPayer > 0) parts.push(`propina: ${fmt(tipPerPayer)}`)
      rows.push({ person: p, total, detail: parts.join(' + ') || 'Sin consumo', isHonored: false })
    })

    return { grand, rows, noOnePays: n === 0 && people.length > 0 }
  }

  const totalItems  = items.reduce((s, it) => s + it.price, 0)
  const hasContent  = items.length > 0
  const tipPctEquiv = tipFixed > 0 && totalItems > 0
    ? (tipFixed / totalItems * 100).toFixed(1)
    : null

  return {
    people, items, honoredId, tipPct, tipFixed, tipPctEquiv,
    hasContent,
    addPerson, removePerson, toggleHonored,
    addItem, removeItem,
    applyTipPct, applyTipFixed,
    calculate,
  }
}
