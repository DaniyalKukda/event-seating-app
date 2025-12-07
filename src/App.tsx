import { useState, useEffect } from 'react';
import { Venue } from './types/venue';
import { SeatingMap } from './components/SeatingMap';
import { SelectionSummary } from './components/SelectionSummary';
import { useSeatSelection } from './hooks/useSeatSelection';
import './App.css';

// Default price tiers (can be extended)
const DEFAULT_PRICE_TIERS: Record<number, number> = {
  1: 50,
  2: 75,
  3: 100,
  4: 150,
  5: 200,
};

function App() {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const {
    selectedSeats,
    toggleSeat,
    clearSelection,
    removeSeat,
    canSelectMore,
  } = useSeatSelection();

  useEffect(() => {
    const loadVenue = async () => {
      try {
        setLoading(true);
        const response = await fetch('/venue.json');
        if (!response.ok) {
          throw new Error('Failed to load venue data');
        }
        const data = (await response.json()) as Venue;
        setVenue(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadVenue();
  }, []);

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">Loading venue data...</div>
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="app-container">
        <div className="error">
          {error || 'Failed to load venue data'}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>{venue.name}</h1>
        <p className="venue-id">Venue ID: {venue.venueId}</p>
      </header>
      <main className="app-main">
        <div className="map-section">
          <SeatingMap
            venue={venue}
            priceTiers={DEFAULT_PRICE_TIERS}
            selectedSeats={selectedSeats}
            onSeatToggle={toggleSeat}
            canSelectMore={canSelectMore}
          />
        </div>
        <aside className="summary-section">
          <SelectionSummary
            selectedSeats={selectedSeats}
            priceTiers={DEFAULT_PRICE_TIERS}
            onClear={clearSelection}
            onRemove={removeSeat}
          />
        </aside>
      </main>
      <footer className="app-footer">
        <div className="legend">
          <h3>Legend</h3>
          <div className="legend-items">
            <div className="legend-item">
              <div className="legend-color available"></div>
              <span>Available</span>
            </div>
            <div className="legend-item">
              <div className="legend-color reserved"></div>
              <span>Reserved</span>
            </div>
            <div className="legend-item">
              <div className="legend-color sold"></div>
              <span>Sold</span>
            </div>
            <div className="legend-item">
              <div className="legend-color held"></div>
              <span>Held</span>
            </div>
            <div className="legend-item">
              <div className="legend-color selected"></div>
              <span>Selected</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

