'use client';

import { useId } from 'react';
import { Icon } from './ui';

export default function Stepper({ label, value, min, max, onChange, full }) {
  const id = useId();
  return (
    <div className={`ff${full ? ' full' : ''}`}>
      <label id={id}>{label}</label>
      <div className="stepper" role="group" aria-labelledby={id}>
        <button type="button" aria-label={`Less: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Icon name="remove" /></button>
        <output>{value}</output>
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Icon name="add" /></button>
      </div>
    </div>
  );
}
