'use client';

import { useRef } from 'react';

export default function Menu({ menuData, filter, onAdd }) {
  const sections = filter === 'all' ? menuData.categories : [filter];

  return (
    <div id="menu-container">
      {sections.map((key) => (
        <Section key={key} label={key} items={menuData[key] || []} onAdd={onAdd} />
      ))}
    </div>
  );
}

function Section({ label, items, onAdd }) {
  return (
    <>
      <div className="section-title">
        {label.charAt(0).toUpperCase() + label.slice(1)}
      </div>
      <div className="grid">
        {items.map((item) => (
          <Card key={item.id} item={item} onAdd={onAdd} />
        ))}
      </div>
    </>
  );
}

function Card({ item, onAdd }) {
  const cardRef  = useRef(null);
  const outOfStock = item.stock !== undefined && item.stock === 0;

  function handleAdd() {
    if (outOfStock) return;
    onAdd(item);
    const card = cardRef.current;
    if (!card) return;
    const flash = document.createElement('div');
    flash.className = 'added-flash';
    card.appendChild(flash);
    setTimeout(() => flash.remove(), 400);
  }

  return (
    <div className={`card${outOfStock ? ' card-oos' : ''}`} ref={cardRef}>
      {outOfStock && <div className="oos-badge">Out of Stock</div>}
      <span className="card-icon">{item.icon}</span>
      <div className="card-name">{item.name}</div>
      <div className="card-desc">{item.desc}</div>
      <div className="card-footer">
        <span className="price">฿{item.price}</span>
        <button
          className="add-btn"
          aria-label={`Add ${item.name}`}
          onClick={handleAdd}
          disabled={outOfStock}
          style={outOfStock ? { opacity: 0.35, cursor: 'not-allowed' } : {}}
        >
          +
        </button>
      </div>
    </div>
  );
}
