import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export default function SeatGrid({ 
  event, 
  seats, 
  selectedSeats, 
  onToggleSeat, 
  onReserve, 
  isReserving,
  activeReservation
}) {
  if (!event || !seats) return null;

  const handleSeatClick = (seat) => {
    if (seat.status !== 'available') return;
    onToggleSeat(seat.seatNumber);
  };

  const isSelected = (seatNumber) => selectedSeats.includes(seatNumber);

  return (
    <div className="seat-booking-container glass-elevated fade-in">
      <div className="booking-header">
        <div>
          <h2 className="event-subtitle">{event.name}</h2>
          <p className="booking-instructions">Select one or more available seats to hold your reservation.</p>
        </div>
      </div>

      {/* Stage Visualization */}
      <div className="stage-container">
        <div className="stage-screen">STAGE / SCREEN</div>
      </div>

      {/* Grid Legend */}
      <div className="legend-container">
        <div className="legend-item">
          <div className="legend-color seat-available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="legend-color seat-selected"></div>
          <span>Selected</span>
        </div>
        <div className="legend-item">
          <div className="legend-color seat-reserved"></div>
          <span>Reserved</span>
        </div>
        <div className="legend-item">
          <div className="legend-color seat-booked"></div>
          <span>Booked</span>
        </div>
      </div>

      {/* Interactive Grid */}
      <div className="seats-grid-wrapper">
        <div className="seats-grid">
          {seats.map((seat) => {
            const selected = isSelected(seat.seatNumber);
            let seatClass = 'seat-available';
            
            if (seat.status === 'booked') {
              seatClass = 'seat-booked';
            } else if (seat.status === 'reserved') {
              seatClass = 'seat-reserved';
            } else if (selected) {
              seatClass = 'seat-selected';
            }

            return (
              <button
                key={seat._id}
                onClick={() => handleSeatClick(seat)}
                disabled={seat.status !== 'available'}
                className={`seat ${seatClass}`}
                title={`Seat ${seat.seatNumber} - ${seat.status}`}
              >
                {seat.seatNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selection Checkout Drawer */}
      <div className="checkout-drawer">
        <div className="checkout-summary">
          <span className="selected-text">
            {selectedSeats.length > 0 
              ? `Selected Seats: ${selectedSeats.sort((a, b) => a - b).join(', ')}`
              : 'No seats selected'
            }
          </span>
          <span className="total-text">
            Total Tickets: <strong>{selectedSeats.length}</strong>
          </span>
        </div>

        <button
          onClick={onReserve}
          disabled={selectedSeats.length === 0 || isReserving || activeReservation}
          className="btn btn-primary reserve-action-btn"
        >
          {isReserving ? 'Holding Seats...' : activeReservation ? 'Seats Held' : 'Reserve Selected Seats'}
        </button>
      </div>

      {activeReservation && (
        <div className="active-hold-notice glass">
          <Info size={16} className="notice-icon" />
          <span>You currently have a seat reservation hold. Complete booking before timer expires.</span>
        </div>
      )}

      <style>{`
        .seat-booking-container {
          padding: 2.25rem;
          margin-bottom: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .booking-header {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 1rem;
        }
        .event-subtitle {
          font-size: 1.5rem;
          color: var(--text-primary);
        }
        .booking-instructions {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }
        .stage-container {
          width: 80%;
          margin: 1rem 0 3rem 0;
          display: flex;
          justify-content: center;
        }
        .stage-screen {
          width: 100%;
          height: 30px;
          border-top: 4px solid var(--color-primary);
          border-radius: 50% / 10px 10px 0 0;
          background: linear-gradient(to bottom, rgba(99, 102, 241, 0.15), transparent);
          color: var(--text-muted);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.3em;
          text-align: center;
          line-height: 25px;
          box-shadow: 0 -10px 20px -5px rgba(99, 102, 241, 0.3);
        }
        .legend-container {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          padding: 0.75rem 1.5rem;
          border-radius: 50px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .legend-color {
          width: 14px;
          height: 14px;
          border-radius: 4px;
        }
        .seats-grid-wrapper {
          width: 100%;
          overflow-x: auto;
          display: flex;
          justify-content: center;
          padding: 1rem 0;
          margin-bottom: 2rem;
        }
        .seats-grid {
          display: grid;
          grid-template-columns: repeat(8, minmax(36px, 1fr));
          gap: 0.75rem;
          justify-content: center;
          max-width: 420px;
        }
        .seat {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          font-family: var(--font-heading);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition-bounce);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .seat-available {
          background: rgba(16, 185, 129, 0.1);
          color: var(--color-available);
          border-color: rgba(16, 185, 129, 0.3);
        }
        .seat-available:hover {
          transform: scale(1.15);
          background: var(--color-available);
          color: #052e16;
          box-shadow: 0 0 12px var(--color-available-glow);
        }
        .seat-selected {
          background: var(--color-selected);
          color: white;
          border-color: var(--color-selected);
          box-shadow: 0 0 12px var(--color-selected-glow);
          transform: scale(1.05);
        }
        .seat-selected:hover {
          transform: scale(1.15);
        }
        .seat-reserved {
          background: rgba(245, 158, 11, 0.15);
          color: var(--color-reserved);
          border-color: rgba(245, 158, 11, 0.4);
          cursor: not-allowed;
          animation: pulseGlow 2s infinite ease-in-out;
        }
        .seat-booked {
          background: rgba(244, 63, 94, 0.1);
          color: rgba(244, 63, 94, 0.4);
          border-color: rgba(244, 63, 94, 0.2);
          cursor: not-allowed;
          text-decoration: line-through;
        }
        .checkout-drawer {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border-color);
          flex-wrap: wrap;
          gap: 1rem;
        }
        .checkout-summary {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .selected-text {
          font-size: 0.95rem;
          color: var(--text-primary);
          font-weight: 500;
        }
        .total-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .total-text strong {
          color: var(--color-secondary);
          font-size: 1rem;
        }
        .reserve-action-btn {
          min-width: 180px;
        }
        .active-hold-notice {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          margin-top: 1.5rem;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.8rem;
          color: var(--color-reserved);
          background: rgba(245, 158, 11, 0.05);
          border-color: rgba(245, 158, 11, 0.15);
        }
        .notice-icon {
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
