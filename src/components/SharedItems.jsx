import { useRef } from 'react'
import { fmt } from '../state/useJama'

export default function SharedItems({ items, onAdd, onRemove }) {
  const nameRef  = useRef()
  const priceRef = useRef()

  function handleAdd() {
    const name  = nameRef.current.value.trim()
    const price = parseFloat(priceRef.current.value)
    if (!price || price <= 0) { priceRef.current.focus(); return }
    onAdd(name, price)
    nameRef.current.value  = ''
    priceRef.current.value = ''
    nameRef.current.focus()
  }

  return (
    <div className="card">
      <div className="section-label">Platillos compartidos</div>

      {items.length === 0
        ? <p className="no-items">Agrega lo que pidieron entre todos</p>
        : (
          <div className="items-stack" style={{ marginBottom: 10 }}>
            {items.map(it => (
              <div className="item-line" key={it.id}>
                <span className="iname">{it.name}</span>
                <span className="iprice">{fmt(it.price)}</span>
                <button className="btn-remove" onClick={() => onRemove(it.id)} aria-label="Quitar">×</button>
              </div>
            ))}
          </div>
        )
      }

      <div className="add-item-row">
        <input
          ref={nameRef}
          className="flex"
          type="text"
          placeholder="Nombre del platillo"
          maxLength={60}
          onKeyDown={e => e.key === 'Enter' && priceRef.current.focus()}
        />
        <input
          ref={priceRef}
          className="w-price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Precio"
          inputMode="decimal"
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
        <button className="btn-icon" onClick={handleAdd}>+</button>
      </div>
    </div>
  )
}
