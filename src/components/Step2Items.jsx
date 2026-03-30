import { useState, useRef } from "react";
import { fmt } from "../state/useJama";

export default function Step2Items({
  items,
  people,
  honoredId,
  onAdd,
  onRemove,
}) {
  const nameRef = useRef();
  const priceRef = useRef();
  const [selectedIds, setSelectedIds] = useState(() => people.map((p) => p.id));

  const allIds = people.map((p) => p.id);
  const allSelected =
    allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

  function togglePerson(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleAdd() {
    const name = nameRef.current.value.trim();
    const price = parseFloat(priceRef.current.value);
    if (!price || price <= 0) {
      priceRef.current.focus();
      return;
    }

    const participantIds =
      allSelected || selectedIds.length === 0 ? null : [...selectedIds];

    onAdd(name, price, participantIds);
    nameRef.current.value = "";
    priceRef.current.value = "";
    setSelectedIds(people.map((p) => p.id));
    nameRef.current.focus();
  }

  function participantLabel(item) {
    if (!item.participantIds) return "Todos";
    const names = item.participantIds
      .map((id) => people.find((p) => p.id === id)?.name)
      .filter(Boolean);
    if (names.length === 0) return "Todos";
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} y ${names[1]}`;
    return `${names.length} personas`;
  }

  return (
    <div className="card">
      <div className="section-label">Pedidos</div>

      {items.length > 0 && (
        <div className="items-stack" style={{ marginBottom: 10 }}>
          {items.map((it) => (
            <div className="item-line" key={it.id}>
              <span className="iname">{it.name}</span>
              <span className="item-who">{participantLabel(it)}</span>
              <span className="iprice">{fmt(it.price)}</span>
              <button
                className="btn-remove"
                onClick={() => onRemove(it.id)}
                aria-label="Quitar"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="add-item-row">
        <input
          ref={nameRef}
          className="flex"
          type="text"
          placeholder="Nombre del pedido"
          maxLength={60}
          onKeyDown={(e) => e.key === "Enter" && priceRef.current.focus()}
        />
        <input
          ref={priceRef}
          className="w-price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Precio"
          inputMode="decimal"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button className="btn-icon" onClick={handleAdd}>
          +
        </button>
      </div>

      <div className="participant-row">
        <span className="tip-label">¿Quiénes?</span>
        <div className="participant-chips">
          <button
            className={`p-chip${allSelected ? " active" : ""}`}
            onClick={() =>
              setSelectedIds(allSelected ? [] : people.map((p) => p.id))
            }
          >
            Todos
          </button>
          {people.map((p) => (
            <button
              key={p.id}
              className={[
                "p-chip",
                selectedIds.includes(p.id) ? "active" : "",
                honoredId === p.id ? "honored-chip" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => togglePerson(p.id)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 && (
        <p className="no-items" style={{ marginTop: 8 }}>
          Agrega los platillos y bebidas
        </p>
      )}
    </div>
  );
}
