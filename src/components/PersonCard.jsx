import { useRef } from 'react'
import { fmt, initials, personTotal } from '../state/useJama'

export default function PersonCard({ person, isHonored, onRemove, onToggleHonored, onAddItem, onRemoveItem }) {
  const nameRef  = useRef()
  const priceRef = useRef()
  const subtotal = personTotal(person)

  function handleAdd() {
    const name  = nameRef.current.value.trim()
    const price = parseFloat(priceRef.current.value)
    if (!price || price <= 0) { priceRef.current.focus(); return }
    onAddItem(person.id, name, price)
    nameRef.current.value  = ''
    priceRef.current.value = ''
    nameRef.current.focus()
  }

  return (
    <div className={`person-card anim${isHonored ? ' is-honored' : ''}`}>
      <div className="person-top">
        <div className="avatar">{initials(person.name)}</div>
        <span className="pname">{person.name}</span>
        {isHonored
          ? <span className="honored-pill">Agasajado</span>
          : subtotal > 0 && <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{fmt(subtotal)}</span>
        }
        <button className="btn-remove" onClick={() => onRemove(person.id)} aria-label="Quitar">×</button>
      </div>

      <div className="person-body">
        <div className="items-stack" style={{ marginBottom: 4 }}>
          {person.items.length === 0
            ? <p className="no-items" style={{ padding: '4px 0 8px' }}>Sin pedidos individuales</p>
            : person.items.map(it => (
              <div className="item-line" key={it.id}>
                <span className="iname">{it.name}</span>
                <span className="iprice">{fmt(it.price)}</span>
                <button className="btn-remove" onClick={() => onRemoveItem(person.id, it.id)} aria-label="Quitar">×</button>
              </div>
            ))
          }
        </div>

        <div className="add-item-row">
          <input
            ref={nameRef}
            className="flex"
            type="text"
            placeholder="Pedido individual"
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

        <div className="person-footer">
          <button
            className={isHonored ? 'btn-green' : 'btn-outline'}
            onClick={() => onToggleHonored(person.id)}
          >
            {isHonored ? '★ Es el agasajado' : '☆ Marcar como agasajado'}
          </button>
        </div>
      </div>
    </div>
  )
}
