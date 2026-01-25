import type { MouseEvent } from 'react';

interface ChipProps {
  label: string;
  active?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onRemove?: () => void;
}

const Chip = ({ label, active, onClick, onRemove }: ChipProps) => {
  return (
    <span className={`chip ${active ? 'chip-active' : ''}`}>
      <button type="button" onClick={onClick} className="chip-button">
        {label}
      </button>
      {onRemove ? (
        <button type="button" onClick={onRemove} className="chip-remove" aria-label={`Remove ${label}`}>
          ×
        </button>
      ) : null}
    </span>
  );
};

export default Chip;
