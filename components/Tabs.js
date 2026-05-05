'use client';

export default function Tabs({ categories, active, onSelect }) {
  const all = ['all', ...categories];

  return (
    <div id="tabs">
      {all.map((cat) => (
        <button
          key={cat}
          className={`tab${cat === active ? ' active' : ''}`}
          onClick={() => onSelect(cat)}
        >
          {cat.charAt(0).toUpperCase() + cat.slice(1)}
        </button>
      ))}
    </div>
  );
}
