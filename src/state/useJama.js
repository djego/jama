import { useState, useRef } from 'react'

export const fmt = n => 'S/. ' + n.toFixed(2)
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const initials = name => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase() || '?'
  return words.slice(0, 3).map(w => w[0]).join('').toUpperCase() || '?'
}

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

    const owedByPerson   = {}
    const honoredByPerson = {}
    const itemsByPerson   = {}
    payers.forEach(p => { owedByPerson[p.id] = 0; honoredByPerson[p.id] = 0; itemsByPerson[p.id] = [] })

    items.forEach(item => {
      const honIn = !!(honored && item.participantIds?.includes(honoredId))

      // Pagadores que participan directamente en este ítem
      let directPayers, honoredNaturalShare, honoredOnlyItem = false

      if (!item.participantIds) {
        // "Todos" → todos en la mesa. El agasajado cuenta como participante natural
        // y su parte se redistribuye entre los pagadores (igual que si fuera explícito)
        directPayers        = payers
        honoredNaturalShare = honored ? item.price / people.length : 0
      } else {
        const filtered = payers.filter(p => item.participantIds.includes(p.id))

        if (filtered.length === 0 && payers.length > 0) {
          // Solo el agasajado estaba en la lista → ítem exclusivo del agasajado
          directPayers        = payers         // todos cubren (para el reparto)
          honoredNaturalShare = item.price     // el costo completo es del agasajado
          honoredOnlyItem     = true
        } else {
          // Ítem de un subgrupo, con o sin agasajado
          directPayers        = filtered
          const totalNatural  = filtered.length + (honIn ? 1 : 0)
          honoredNaturalShare = honIn ? item.price / totalNatural : 0
        }
      }

      if (directPayers.length === 0) return

      // La parte del agasajado se reparte ENTRE TODOS LOS PAGADORES por igual
      const honoredRedistribPerPayer = n > 0 ? honoredNaturalShare / n : 0

      // La parte propia de cada pagador directo (excluyendo la parte del agasajado)
      const ownSharePerDirectPayer = honoredOnlyItem
        ? 0  // no comieron esto — todo va a aporte
        : (item.price - honoredNaturalShare) / directPayers.length

      // Todos los pagadores reciben el aporte del agasajado
      payers.forEach(p => {
        owedByPerson[p.id]    += honoredRedistribPerPayer
        honoredByPerson[p.id] += honoredRedistribPerPayer
      })

      // Solo los pagadores directos reciben su parte propia
      if (ownSharePerDirectPayer > 0) {
        directPayers.forEach(p => {
          owedByPerson[p.id] += ownSharePerDirectPayer
          itemsByPerson[p.id].push({ name: item.name, amount: ownSharePerDirectPayer })
        })
      }
    })

    const rows = []

    if (honored) {
      rows.push({
        person: honored,
        total: 0,
        detail: 'No paga — cubierto por los demás',
        isHonored: true,
        itemBreakdown: [],
      })
    }

    payers.forEach(p => {
      const ownPedidos  = owedByPerson[p.id] - honoredByPerson[p.id]
      const honAporte   = honoredByPerson[p.id]
      const total       = owedByPerson[p.id] + tipPerPayer
      const parts       = []
      if (ownPedidos  > 0.001) parts.push(`pedidos: ${fmt(ownPedidos)}`)
      if (honAporte   > 0.001) parts.push(`aporte por ${honored.name}: ${fmt(honAporte)}`)
      if (tipPerPayer > 0.001) parts.push(`propina: ${fmt(tipPerPayer)}`)

      // itemBreakdown solo contiene los ítems propios (para el modo detallado)
      const breakdown = [...itemsByPerson[p.id]]

      rows.push({ person: p, total, detail: parts.join(' + ') || 'Sin consumo', isHonored: false, itemBreakdown: breakdown })
    })

    const honoredTotal = Object.values(honoredByPerson).reduce((s, v) => s + v, 0)
    return { grand, rows, noOnePays: n === 0 && people.length > 0, tipTotal: tipAmt, honoredTotal, honoredName: honored?.name ?? null }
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
