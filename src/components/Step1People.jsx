import { useRef } from "react";
import { initials } from "../state/useJama";

export default function Step1People({
  people,
  honoredId,
  onAdd,
  onRemove,
  onToggleHonored,
}) {
  const inputRef = useRef();

  function handleAdd() {
    const name = inputRef.current.value.trim();
    const ok = onAdd(name);
    if (ok) {
      inputRef.current.value = "";
      inputRef.current.focus();
    } else {
      inputRef.current.select();
    }
  }

  return (
    <div className="card">
      <div className="section-label">¿Quiénes van a comer?</div>

      <div className="row" style={{ marginBottom: 12 }}>
        <input
          ref={inputRef}
          className="flex"
          type="text"
          placeholder="Nombre"
          maxLength={40}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button
          className="btn-primary"
          onClick={handleAdd}
          style={{ padding: "0 20px", whiteSpace: "nowrap" }}
        >
          Agregar
        </button>
      </div>

      {people.length === 0 ? (
        <p className="no-items">Agrega al menos una persona para continuar</p>
      ) : (
        <div className="people-chips">
          {people.map((person) => (
            <div
              key={person.id}
              className={`person-chip${honoredId === person.id ? " is-honored" : ""}`}
            >
              <div className="avatar">{initials(person.name)}</div>
              <span className="pname">{person.name}</span>
              {honoredId === person.id && (
                <span className="honored-pill">Agasajado</span>
              )}
              <button
                className={
                  honoredId === person.id ? "btn-green-sm" : "btn-outline-sm"
                }
                onClick={() => onToggleHonored(person.id)}
                title={
                  honoredId === person.id
                    ? "Quitar agasajado"
                    : "Marcar como agasajado"
                }
              >
                {honoredId === person.id ? "★" : "☆"}
              </button>
              <button
                className="btn-remove"
                onClick={() => onRemove(person.id)}
                aria-label="Quitar"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
