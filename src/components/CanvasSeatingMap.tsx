import {
  useRef,
  useEffect,
  useMemo,
  useState,
  useCallback,
  memo,
} from 'react';
import { Venue, Seat as SeatType } from '../types/venue';
import { SelectedSeat } from '../hooks/useSeatSelection';

interface CanvasSeatingMapProps {
  venue: Venue;
  priceTiers: Record<number, number>;
  selectedSeats: SelectedSeat[];
  onSeatToggle: (seat: SeatType, sectionId: string, rowIndex: number) => void;
  canSelectMore: boolean;
}

interface SeatData {
  seat: SeatType;
  sectionId: string;
  rowIndex: number;
  isSelected: boolean;
}

const SEAT_SIZE = 16;
const SEAT_HEIGHT = 12;
const HOVER_SCALE = 1.15;

// Color schemes for different seat statuses
const SEAT_COLORS = {
  available: {
    base: '#10b981',
    light: '#34d399',
    dark: '#059669',
    shadow: 'rgba(16, 185, 129, 0.4)',
  },
  reserved: {
    base: '#f59e0b',
    light: '#fbbf24',
    dark: '#d97706',
    shadow: 'rgba(245, 158, 11, 0.4)',
  },
  sold: {
    base: '#ef4444',
    light: '#f87171',
    dark: '#dc2626',
    shadow: 'rgba(239, 68, 68, 0.4)',
  },
  held: {
    base: '#8b5cf6',
    light: '#a78bfa',
    dark: '#7c3aed',
    shadow: 'rgba(139, 92, 246, 0.4)',
  },
  selected: {
    base: '#3b82f6',
    light: '#60a5fa',
    dark: '#2563eb',
    shadow: 'rgba(59, 130, 246, 0.5)',
  },
};

function drawSeat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  status: SeatType['status'],
  isSelected: boolean,
  isHovered: boolean,
  scale: number = 1
) {
  const size = SEAT_SIZE;
  const height = SEAT_HEIGHT;
  const centerX = x;
  const centerY = y;

  // Determine colors
  const colors = isSelected
    ? SEAT_COLORS.selected
    : SEAT_COLORS[status] || SEAT_COLORS.available;

  // Save context
  ctx.save();

  // Apply hover scale
  if (isHovered) {
    ctx.translate(centerX, centerY);
    ctx.scale(HOVER_SCALE, HOVER_SCALE);
    ctx.translate(-centerX, -centerY);
  }

  // Draw shadow (more realistic elliptical shadow)
  const shadowGradient = ctx.createRadialGradient(
    centerX + 1,
    centerY + height / 2 + 1,
    0,
    centerX + 1,
    centerY + height / 2 + 1,
    size / 2 + 2
  );
  shadowGradient.addColorStop(0, colors.shadow);
  shadowGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.1)');
  shadowGradient.addColorStop(1, 'transparent');
  
  ctx.beginPath();
  ctx.ellipse(
    centerX + 1,
    centerY + height / 2 + 1,
    size / 2 + 1,
    size / 3,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = shadowGradient;
  ctx.fill();

  // Helper function to draw rounded rectangle
  const drawRoundedRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Draw seat back (3D effect with better gradient)
  const gradient = ctx.createLinearGradient(
    centerX - size / 2,
    centerY - height / 2,
    centerX + size / 2,
    centerY + height / 2
  );
  gradient.addColorStop(0, colors.light);
  gradient.addColorStop(0.3, colors.base);
  gradient.addColorStop(0.7, colors.base);
  gradient.addColorStop(1, colors.dark);

  // Seat cushion (main body) with 3D depth
  drawRoundedRect(
    centerX - size / 2,
    centerY - height / 2,
    size,
    height,
    3
  );
  ctx.fillStyle = gradient;
  ctx.fill();

  // Top highlight for 3D effect
  const highlightGradient = ctx.createLinearGradient(
    centerX - size / 2,
    centerY - height / 2,
    centerX - size / 2,
    centerY - height / 2 + height / 2
  );
  highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
  highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  
  drawRoundedRect(
    centerX - size / 2 + 1,
    centerY - height / 2 + 1,
    size - 2,
    height / 2,
    2
  );
  ctx.fillStyle = highlightGradient;
  ctx.fill();

  // Bottom shadow for depth
  const bottomShadow = ctx.createLinearGradient(
    centerX - size / 2,
    centerY,
    centerX - size / 2,
    centerY + height / 2
  );
  bottomShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
  bottomShadow.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
  
  drawRoundedRect(
    centerX - size / 2 + 1,
    centerY,
    size - 2,
    height / 2,
    2
  );
  ctx.fillStyle = bottomShadow;
  ctx.fill();

  // Border with better styling
  ctx.strokeStyle = isSelected ? '#1e40af' : '#ffffff';
  ctx.lineWidth = isSelected ? 2.5 : 1.5;
  drawRoundedRect(
    centerX - size / 2,
    centerY - height / 2,
    size,
    height,
    3
  );
  ctx.stroke();

  // Inner border for selected seats
  if (isSelected) {
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 1;
    drawRoundedRect(
      centerX - size / 2 + 1,
      centerY - height / 2 + 1,
      size - 2,
      height - 2,
      2
    );
    ctx.stroke();
  }

  // Selection indicator (glowing ring for selected seats)
  if (isSelected) {
    const ringGradient = ctx.createRadialGradient(
      centerX,
      centerY,
      size / 2,
      centerX,
      centerY,
      size / 2 + 4
    );
    ringGradient.addColorStop(0, 'rgba(59, 130, 246, 0.6)');
    ringGradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
    
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    drawRoundedRect(
      centerX - size / 2 - 3,
      centerY - height / 2 - 3,
      size + 6,
      height + 6,
      4
    );
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

export const CanvasSeatingMap = memo(function CanvasSeatingMap({
  venue,
  priceTiers,
  selectedSeats,
  onSeatToggle,
  canSelectMore,
}: CanvasSeatingMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);
  const [focusedSeat, setFocusedSeat] = useState<{
    seat: SeatType;
    sectionId: string;
    rowIndex: number;
  } | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPanPoint = useRef({ x: 0, y: 0 });
  const tooltipPosition = useRef({ x: 0, y: 0 });
  const touchStartDistance = useRef(0);
  const touchStartScale = useRef(1);

  const selectedSeatIds = useMemo(
    () => new Set(selectedSeats.map((s) => s.id)),
    [selectedSeats]
  );

  // Flatten all seats with their state
  const allSeats = useMemo(() => {
    const seats: SeatData[] = [];

    venue.sections.forEach((section) => {
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          seats.push({
            seat,
            sectionId: section.id,
            rowIndex: row.index,
            isSelected: selectedSeatIds.has(seat.id),
          });
        });
      });
    });

    return seats;
  }, [venue, selectedSeatIds]);

  // Get seat at coordinates
  const getSeatAtPoint = useCallback(
    (x: number, y: number): SeatData | null => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || !canvasRef.current) return null;

      // Transform screen coordinates to canvas coordinates
      const canvasX = (x - rect.left - pan.x) / scale;
      const canvasY = (y - rect.top - pan.y) / scale;

      for (const seatData of allSeats) {
        const dx = Math.abs(canvasX - seatData.seat.x);
        const dy = Math.abs(canvasY - seatData.seat.y);
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < SEAT_SIZE / 2) {
          return seatData;
        }
      }

      return null;
    },
    [allSeats, pan, scale]
  );

  // Render canvas
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply transformations
    ctx.save();
    
    // Scale first, then translate
    ctx.scale(dpr, dpr);
    ctx.translate(pan.x, pan.y);
    ctx.scale(scale, scale);

    // Set canvas background
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, venue.map.width, venue.map.height);

    // Draw grid pattern for better visual reference
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1 / scale;
    const gridSize = 50;
    
    // Calculate visible area
    const viewLeft = -pan.x / scale;
    const viewTop = -pan.y / scale;
    const viewRight = viewLeft + rect.width / scale;
    const viewBottom = viewTop + rect.height / scale;
    
    const startX = Math.floor(viewLeft / gridSize) * gridSize;
    const startY = Math.floor(viewTop / gridSize) * gridSize;
    const endX = Math.ceil(viewRight / gridSize) * gridSize;
    const endY = Math.ceil(viewBottom / gridSize) * gridSize;

    for (let x = startX; x <= endX; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
      ctx.stroke();
    }
    for (let y = startY; y <= endY; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
      ctx.stroke();
    }

    // Draw all seats
    allSeats.forEach((seatData) => {
      const isHovered = hoveredSeat === seatData.seat.id;
      drawSeat(
        ctx,
        seatData.seat.x,
        seatData.seat.y,
        seatData.seat.status,
        seatData.isSelected,
        isHovered,
        1
      );
    });

    ctx.restore();
  }, [allSeats, hoveredSeat, scale, pan, venue]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Set canvas size to match container
      const displayWidth = Math.max(rect.width, venue.map.width);
      const displayHeight = Math.max(rect.height, venue.map.height);

      canvas.width = displayWidth * dpr;
      canvas.height = displayHeight * dpr;
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;

      render();
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [venue, render]);

  // Re-render when data changes
  useEffect(() => {
    render();
  }, [render]);

  // Mouse event handlers
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (isDragging.current) {
        const dx = e.clientX - lastPanPoint.current.x;
        const dy = e.clientY - lastPanPoint.current.y;
        setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
        lastPanPoint.current = { x: e.clientX, y: e.clientY };
        return;
      }

      const seat = getSeatAtPoint(e.clientX, e.clientY);
      setHoveredSeat(seat?.seat.id || null);

      if (seat) {
        setFocusedSeat({
          seat: seat.seat,
          sectionId: seat.sectionId,
          rowIndex: seat.rowIndex,
        });
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
          tooltipPosition.current = {
            x: e.clientX - rect.left + 15,
            y: e.clientY - rect.top - 10,
          };
        }
      } else {
        setFocusedSeat(null);
      }
    },
    [getSeatAtPoint]
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredSeat(null);
    setFocusedSeat(null);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const seat = getSeatAtPoint(e.clientX, e.clientY);
      if (seat && seat.seat.status === 'available') {
        if (seat.isSelected || canSelectMore) {
          onSeatToggle(seat.seat, seat.sectionId, seat.rowIndex);
        }
      } else {
        setFocusedSeat(null);
      }
    },
    [getSeatAtPoint, onSeatToggle, canSelectMore]
  );

  // Pan and zoom handlers
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.max(0.5, Math.min(3, scale * delta));

      // Zoom towards mouse position
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const newPanX = mouseX - (mouseX - pan.x) * (newScale / scale);
      const newPanY = mouseY - (mouseY - pan.y) * (newScale / scale);

      setScale(newScale);
      setPan({ x: newPanX, y: newPanY });
    },
    [scale, pan]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (e.button === 0 && e.ctrlKey) {
        // Ctrl + Left mouse button for panning
        isDragging.current = true;
        lastPanPoint.current = { x: e.clientX, y: e.clientY };
        e.preventDefault();
      }
    },
    []
  );

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  // Touch handlers for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      // Pinch zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      touchStartDistance.current = distance;
      touchStartScale.current = scale;
    } else if (e.touches.length === 1) {
      // Single touch - check for seat or start pan
      const touch = e.touches[0];
      const seat = getSeatAtPoint(touch.clientX, touch.clientY);
      if (!seat) {
        isDragging.current = true;
        lastPanPoint.current = { x: touch.clientX, y: touch.clientY };
      }
    }
  }, [scale, getSeatAtPoint]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    
    if (e.touches.length === 2) {
      // Pinch zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      const newScale = (touchStartScale.current * distance) / touchStartDistance.current;
      setScale(Math.max(0.5, Math.min(3, newScale)));
    } else if (e.touches.length === 1 && isDragging.current) {
      // Pan
      const touch = e.touches[0];
      const dx = touch.clientX - lastPanPoint.current.x;
      const dy = touch.clientY - lastPanPoint.current.y;
      setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      lastPanPoint.current = { x: touch.clientX, y: touch.clientY };
    } else if (e.touches.length === 1) {
      // Hover effect
      const touch = e.touches[0];
      const seat = getSeatAtPoint(touch.clientX, touch.clientY);
      setHoveredSeat(seat?.seat.id || null);
      if (seat) {
        setFocusedSeat({
          seat: seat.seat,
          sectionId: seat.sectionId,
          rowIndex: seat.rowIndex,
        });
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
          tooltipPosition.current = {
            x: touch.clientX - rect.left + 15,
            y: touch.clientY - rect.top - 10,
          };
        }
      }
    }
  }, [getSeatAtPoint]);

  const handleTouchEnd = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 0) {
      isDragging.current = false;
    }
    if (e.changedTouches.length === 1 && !isDragging.current) {
      // Tap to select
      const touch = e.changedTouches[0];
      const seat = getSeatAtPoint(touch.clientX, touch.clientY);
      if (seat && seat.seat.status === 'available') {
        if (seat.isSelected || canSelectMore) {
          onSeatToggle(seat.seat, seat.sectionId, seat.rowIndex);
        }
      }
    }
  }, [getSeatAtPoint, onSeatToggle, canSelectMore]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocusedSeat(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      ref={containerRef}
      className="canvas-seating-map-container"
      style={{ position: 'relative', width: '100%', height: '100%' }}
    >
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          cursor: isDragging.current
            ? 'grabbing'
            : hoveredSeat
            ? 'pointer'
            : 'default',
          display: 'block',
        }}
        aria-label={`Seating map for ${venue.name}`}
        role="img"
        tabIndex={0}
      />
      {focusedSeat && (
        <div
          className="seat-tooltip"
          role="tooltip"
          style={{
            position: 'absolute',
            left: `${tooltipPosition.current.x}px`,
            top: `${tooltipPosition.current.y}px`,
            pointerEvents: 'none',
            zIndex: 1000,
          }}
        >
          <p>
            <strong>Seat:</strong> {focusedSeat.seat.id}
          </p>
          <p>
            <strong>Section:</strong> {focusedSeat.sectionId}
          </p>
          <p>
            <strong>Row:</strong> {focusedSeat.rowIndex}
          </p>
          <p>
            <strong>Price:</strong> ${priceTiers[focusedSeat.seat.priceTier] || 0}
          </p>
          <p>
            <strong>Status:</strong> {focusedSeat.seat.status}
          </p>
        </div>
      )}
      <div className="canvas-controls">
        <button
          onClick={() => {
            setScale(1);
            setPan({ x: 0, y: 0 });
          }}
          className="zoom-reset"
          aria-label="Reset zoom and pan"
        >
          Reset View
        </button>
        <div className="canvas-hints">
          <p>Scroll to zoom • Ctrl+Drag to pan</p>
        </div>
      </div>
    </div>
  );
});

