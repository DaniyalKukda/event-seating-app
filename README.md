# Event Seating Application

A React + TypeScript application for rendering and managing interactive seating maps for events. Users can select up to 8 seats, view seat details, and see a live summary with pricing.

## Architecture Choices and Trade-offs

### Technology Stack

**Vite + React**: I chose Vite over Next.js for this application because:
- **Performance**: Vite provides faster development builds and hot module replacement, which is crucial when iterating on a complex visualization
- **Simplicity**: Since this is a client-side only application with no server-side rendering requirements, Vite's simpler architecture reduces complexity
- **Bundle Size**: Vite's optimized production builds help keep the bundle size small, important for mobile users
- **Trade-off**: We lose Next.js's built-in routing and SSR capabilities, but these aren't needed for this single-page application

**TypeScript with Strict Mode**: Enforced strict type checking ensures:
- Type safety catches errors at compile time
- Better IDE autocomplete and refactoring support
- Self-documenting code through type definitions
- **Trade-off**: Slightly more verbose code, but the safety benefits far outweigh the cost

### Performance Optimizations for Large Venues (~15,000 seats)

**SVG Rendering**: I chose SVG over Canvas for seat rendering because:
- **Scalability**: SVG maintains crisp rendering at any zoom level
- **Accessibility**: Native DOM elements enable proper keyboard navigation and screen reader support
- **Interactivity**: Each seat is a clickable DOM element, making event handling straightforward
- **React Integration**: SVG elements work seamlessly with React's declarative rendering
- **Trade-off**: SVG can be slower than Canvas for very large datasets, but React.memo and efficient rendering strategies mitigate this

**React.memo for Seat Component**: Each seat is memoized to prevent unnecessary re-renders:
- Only re-renders when its own props change (selection state, status)
- Critical for maintaining 60fps with thousands of seats
- **Trade-off**: Slightly more memory usage, but the performance gain is essential

**Flattened Seat Array**: All seats are flattened into a single array during render:
- Simplifies rendering logic
- Enables efficient iteration
- **Trade-off**: Small memory overhead, but negligible compared to the performance benefit

**useMemo for Computed Values**: Selected seat IDs are memoized as a Set:
- O(1) lookup time for checking if a seat is selected
- Prevents recalculating on every render
- **Trade-off**: Minimal - this is a clear performance win with no downside

### State Management

**Custom Hook (useSeatSelection)**: I created a custom hook instead of using a state management library because:
- **Simplicity**: The state is relatively simple (array of selected seats)
- **No External Dependencies**: Reduces bundle size and complexity
- **LocalStorage Integration**: Built directly into the hook, keeping persistence logic co-located
- **Trade-off**: If the app grows significantly, we might need Redux/Zustand, but YAGNI principle applies here

**LocalStorage Persistence**: Selections persist across page reloads:
- Automatic save/load on mount and selection changes
- Error handling for quota exceeded or disabled storage
- **Trade-off**: No server sync, but meets the requirement and keeps the app simple

### Accessibility Features

**ARIA Labels**: Every interactive element has descriptive aria-labels:
- Screen readers can announce seat details (ID, section, row, status, price)
- Buttons have clear action descriptions

**Keyboard Navigation**: 
- Seats are focusable with `tabIndex={0}` when available
- Enter/Space keys trigger selection
- Focus outlines are clearly visible
- **Trade-off**: More complex event handling, but essential for accessibility compliance

**Semantic HTML**: Proper use of roles (`button`, `region`, `list`, `tooltip`):
- Improves screen reader experience
- Better semantic meaning for assistive technologies

### Responsive Design

**CSS Grid Layout**: Main layout uses CSS Grid:
- Desktop: Side-by-side map and summary
- Mobile: Stacked layout with summary on top
- **Trade-off**: Grid is well-supported, but older browsers might need fallbacks (not a concern for modern apps)

**Viewport-based Styling**: Media queries handle mobile/tablet/desktop:
- Tooltip repositions on mobile to avoid viewport edges
- Summary section has max-height to prevent overflow
- **Trade-off**: More CSS to maintain, but provides better UX across devices

### Additional Libraries

**No External UI Libraries**: I chose to build custom components instead of using Material-UI or similar:
- **Bundle Size**: Keeps the app lightweight
- **Customization**: Full control over styling and behavior
- **Learning**: Demonstrates ability to build from scratch
- **Trade-off**: More code to write, but results in a smaller, more tailored solution

### Future Improvements

If this were a production application, I would consider:
1. **Virtual Scrolling**: For venues with 50k+ seats, implement virtualization to only render visible seats
2. **Canvas Fallback**: For extremely large venues, provide a Canvas-based renderer as an option
3. **Web Workers**: Offload seat data processing to a worker thread
4. **Service Worker**: Cache venue data for offline support
5. **Animation**: Add smooth transitions when selecting/deselecting seats
6. **Zoom/Pan**: Implement zoom and pan controls for better navigation on large maps

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (package manager)

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

### Project Structure

```
src/
  components/        # React components
    Seat.tsx        # Individual seat component (memoized)
    SeatingMap.tsx  # Main map container
    SelectionSummary.tsx  # Selected seats summary
  hooks/
    useSeatSelection.ts  # Selection state management
  types/
    venue.ts        # TypeScript type definitions
  App.tsx           # Main application component
  main.tsx          # Application entry point
public/
  venue.json        # Venue data file
```

## Features

- ✅ Load and render venue data from JSON
- ✅ Clickable seats with visual feedback
- ✅ Keyboard navigation support
- ✅ Seat details display on hover/focus
- ✅ Select up to 8 seats
- ✅ Live selection summary with subtotal
- ✅ LocalStorage persistence
- ✅ Full accessibility support (ARIA, keyboard nav)
- ✅ Responsive design (desktop & mobile)
- ✅ Optimized for large venues (~15k seats)

## Browser Support

Modern browsers with ES2020 support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

