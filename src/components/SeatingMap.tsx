import { Venue, Seat as SeatType } from '../types/venue';
import { SelectedSeat } from '../hooks/useSeatSelection';
import { CanvasSeatingMap } from './CanvasSeatingMap';

interface SeatingMapProps {
  venue: Venue;
  priceTiers: Record<number, number>;
  selectedSeats: SelectedSeat[];
  onSeatToggle: (seat: SeatType, sectionId: string, rowIndex: number) => void;
  canSelectMore: boolean;
}

export function SeatingMap({
  venue,
  priceTiers,
  selectedSeats,
  onSeatToggle,
  canSelectMore,
}: SeatingMapProps) {
  return (
    <div className="seating-map-container">
      <CanvasSeatingMap
        venue={venue}
        priceTiers={priceTiers}
        selectedSeats={selectedSeats}
        onSeatToggle={onSeatToggle}
        canSelectMore={canSelectMore}
      />
    </div>
  );
}

