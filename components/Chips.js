'use client';

// One row of filter pills; the chosen one is scrolled into view. options: [value, text, full name]
export default function Chips({ label, options, value, onChange, listRef }) {
  return (
    <div className="chips" role="group" aria-label={label} ref={listRef}>
      {options.map(([id, text, name]) => (
        <button key={id} type="button" aria-pressed={id === value} aria-label={name} onClick={(e) => { onChange(id); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }}>{text}</button>
      ))}
    </div>
  );
}
