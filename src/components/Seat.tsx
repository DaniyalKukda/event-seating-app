import { memo } from 'react';
import { Seat as SeatType } from '../types/venue';

interface SeatProps {
  seat: SeatType;
  sectionId: string;
  rowIndex: number;
  isSelected: boolean;
  onSelect: (seat: SeatType, sectionId: string, rowIndex: number) => void;
  onFocus: (seat: SeatType, sectionId: string, rowIndex: number) => void;
  onBlur?: () => void;
  priceTiers: Record<number, number>;
}

const SEAT_SIZE = 12;
const SEAT_RADIUS = 2;

function SeatComponent({
  seat,
  sectionId,
  rowIndex,
  isSelected,
  onSelect,
  onFocus,
  onBlur,
  priceTiers,
}: SeatProps) {
  const getSeatColor = () => {
    if (isSelected) return '#3b82f6'; // blue
    if (seat.status === 'available') return '#10b981'; // green
    if (seat.status === 'reserved') return '#f59e0b'; // orange
    if (seat.status === 'sold') return '#ef4444'; // red
    if (seat.status === 'held') return '#8b5cf6'; // purple
    return '#6b7280'; // gray
  };

  const isClickable = seat.status === 'available';

  const handleClick = () => {
    if (isClickable) {
      onSelect(seat, sectionId, rowIndex);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isClickable) {
        onSelect(seat, sectionId, rowIndex);
      }
    }
  };

  const handleFocus = () => {
    onFocus(seat, sectionId, rowIndex);
  };

  const handleBlur = () => {
    onBlur?.();
  };

  const price = priceTiers[seat.priceTier] || 0;

  return (
    <g
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      tabIndex={isClickable ? 0 : -1}
      aria-label={`Seat ${seat.id}, Section ${sectionId}, Row ${rowIndex}, ${seat.status}, Price: $${price}`}
      role="button"
      aria-pressed={isSelected}
      aria-disabled={!isClickable}
      style={{ cursor: isClickable ? 'pointer' : 'not-allowed' }}
    >
      <rect
        x={seat.x - SEAT_SIZE / 2}
        y={seat.y - SEAT_SIZE / 2}
        width={SEAT_SIZE}
        height={SEAT_SIZE}
        rx={SEAT_RADIUS}
        fill={getSeatColor()}
        stroke={isSelected ? '#1e40af' : '#ffffff'}
        strokeWidth={isSelected ? 2 : 1}
        pointerEvents="none"
      />
    </g>
  );
}

export const Seat = memo(SeatComponent);
