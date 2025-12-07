import { useState, useEffect, useCallback } from 'react';
import { Seat } from '../types/venue';

const MAX_SELECTIONS = 8;
const STORAGE_KEY = 'event-seating-selection';

export interface SelectedSeat extends Seat {
  sectionId: string;
  rowIndex: number;
}

export function useSeatSelection() {
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SelectedSeat[];
        setSelectedSeats(parsed);
      }
    } catch (error) {
      console.error('Failed to load selection from localStorage:', error);
    }
  }, []);

  // Save to localStorage whenever selection changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats));
    } catch (error) {
      console.error('Failed to save selection to localStorage:', error);
    }
  }, [selectedSeats]);

  const toggleSeat = useCallback(
    (seat: Seat, sectionId: string, rowIndex: number) => {
      setSelectedSeats((prev) => {
        // Check if seat is already selected
        const existingIndex = prev.findIndex((s) => s.id === seat.id);
        if (existingIndex >= 0) {
          // Deselect
          return prev.filter((_, index) => index !== existingIndex);
        }

        // Check if seat is available
        if (seat.status !== 'available') {
          return prev;
        }

        // Check if we've reached max selections
        if (prev.length >= MAX_SELECTIONS) {
          return prev;
        }

        // Add new selection
        return [
          ...prev,
          {
            ...seat,
            sectionId,
            rowIndex,
          },
        ];
      });
    },
    []
  );

  const clearSelection = useCallback(() => {
    setSelectedSeats([]);
  }, []);

  const removeSeat = useCallback((seatId: string) => {
    setSelectedSeats((prev) => prev.filter((s) => s.id !== seatId));
  }, []);

  return {
    selectedSeats,
    toggleSeat,
    clearSelection,
    removeSeat,
    maxSelections: MAX_SELECTIONS,
    canSelectMore: selectedSeats.length < MAX_SELECTIONS,
  };
}

