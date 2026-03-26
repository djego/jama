import { useRef } from 'react'
import PersonCard from './PersonCard'

export default function PeopleList({ people, honoredId, onAdd, onRemove, onToggleHonored, onAddItem, onRemoveItem }) {
  const inputRef = useRef()

  function handleAdd() {
    const name = inputRef.current.value.trim()
    const ok = onAdd(name)
    if (ok) {
      inputRef.current.value = ''
      inputRef.current.focus()
    } else {
      inputRef.current.select()
    }
  }

  return (
    <div className="card">
      <div className="section-label">Personas en la mesa</div>

      <div className="row" style={{ marginBottom: 12 }}>
        <input
          ref={inputRef}
          className="flex"
          type="text"
          placeholder="Nombre"
          maxLength={40}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
        <button
          className="btn-primary"
          onClick={handleAdd}
          style={{ padding: '0 20px', whiteSpace: 'nowrap' }}
        >
          Agregar
        </button>
      </div>

      <div className="people-stack">
        {people.length === 0
          ? <p className="no-items">Agrega personas para comenzar</p>
          : people.map(person => (
            <PersonCard
              key={person.id}
              person={person}
              isHonored={honoredId === person.id}
              onRemove={onRemove}
              onToggleHonored={onToggleHonored}
              onAddItem={onAddItem}
              onRemoveItem={onRemoveItem}
            />
          ))
        }
      </div>
    </div>
  )
}
