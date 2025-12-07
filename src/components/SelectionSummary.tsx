import { useMemo } from 'react';
import { SelectedSeat } from '../hooks/useSeatSelection';
import { PriceTier } from '../types/venue';

interface SelectionSummaryProps {
  selectedSeats: SelectedSeat[];
  priceTiers: Record<number, number>;
  onClear: () => void;
  onRemove: (seatId: string) => void;
}

export function SelectionSummary({
  selectedSeats,
  priceTiers,
  onClear,
  onRemove,
}: SelectionSummaryProps) {
  const subtotal = useMemo(() => {
    return selectedSeats.reduce((sum, seat) => {
      const price = priceTiers[seat.priceTier] || 0;
      return sum + price;
    }, 0);
  }, [selectedSeats, priceTiers]);

  if (selectedSeats.length === 0) {
    return (
      <div className="selection-summary empty">
        <p>No seats selected</p>
        <p className="hint">Click on available seats to select (up to 8)</p>
      </div>
    );
  }

  return (
    <div className="selection-summary" role="region" aria-label="Selected seats">
      <div className="summary-header">
        <h2>Selected Seats ({selectedSeats.length}/8)</h2>
        <button
          onClick={onClear}
          className="clear-button"
          aria-label="Clear all selections"
        >
          Clear All
        </button>
      </div>
      <ul className="selected-seats-list" role="list">
        {selectedSeats.map((seat) => {
          const price = priceTiers[seat.priceTier] || 0;
          return (
            <li key={seat.id} className="selected-seat-item">
              <div className="seat-info">
                <span className="seat-id">{seat.id}</span>
                <span className="seat-details">
                  Section {seat.sectionId}, Row {seat.rowIndex}
                </span>
              </div>
              <div className="seat-price-actions">
                <span className="seat-price">${price}</span>
                <button
                  onClick={() => onRemove(seat.id)}
                  className="remove-button"
                  aria-label={`Remove seat ${seat.id}`}
                >
                  ×
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="subtotal">
        <strong>Subtotal: ${subtotal.toFixed(2)}</strong>
      </div>
    </div>
  );
}

