import React, { useState } from 'react';
import { Calendar, MapPin, Search, UserCheck } from 'lucide-react';

export default function EventList({ events, onSelectEvent, selectedEventId }) {
  const [searchTerm, setSearchTerm] = useState('');

  const formatDate = (dateString) => {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const filteredEvents = events.filter(event => 
    event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="events-container fade-in">
      <div className="events-header">
        <h2 className="section-title">Explore Events</h2>
        <div className="search-bar glass">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by event name or venue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="no-results glass">
          <p>No events found matching your search.</p>
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const isSelected = selectedEventId === event._id;
            const isSoldOut = event.availableSeats === 0;

            return (
              <div 
                key={event._id} 
                className={`event-card glass ${isSelected ? 'selected-card' : ''} ${isSoldOut ? 'sold-out-card' : ''}`}
              >
                <div className="event-info">
                  <h3 className="event-title">{event.name}</h3>
                  
                  <div className="event-detail">
                    <Calendar size={16} className="detail-icon" />
                    <span>{formatDate(event.date)}</span>
                  </div>

                  <div className="event-detail">
                    <MapPin size={16} className="detail-icon" />
                    <span>{event.venue}</span>
                  </div>
                </div>

                <div className="event-footer">
                  <div className="seats-count-container">
                    <span className="seats-left">
                      {event.availableSeats} / {event.totalSeats}
                    </span>
                    <span className="seats-label">Seats Available</span>
                  </div>

                  <button
                    onClick={() => onSelectEvent(event._id)}
                    disabled={isSoldOut && !isSelected}
                    className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'} select-btn`}
                  >
                    {isSoldOut ? 'Sold Out' : isSelected ? 'Viewing Seats' : 'Select Seats'}
                  </button>
                </div>
                
                {isSoldOut && <div className="sold-out-badge">Sold Out</div>}
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .events-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-bottom: 3rem;
        }
        .events-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .section-title {
          font-size: 1.5rem;
          color: var(--text-primary);
          position: relative;
          padding-left: 0.75rem;
        }
        .section-title::before {
          content: '';
          position: absolute;
          left: 0;
          top: 15%;
          bottom: 15%;
          width: 4px;
          background: linear-gradient(to bottom, var(--color-primary), var(--color-secondary));
          border-radius: 2px;
        }
        .search-bar {
          display: flex;
          align-items: center;
          padding: 0.5rem 1rem;
          width: 100%;
          max-width: 380px;
          border-radius: 50px;
          background: rgba(255, 255, 255, 0.02);
        }
        .search-icon {
          color: var(--text-muted);
          margin-right: 0.75rem;
        }
        .search-bar input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: inherit;
          font-size: 0.9rem;
        }
        .search-bar input::placeholder {
          color: var(--text-muted);
        }
        .events-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .event-card {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 1.75rem;
          transition: var(--transition-bounce);
          overflow: hidden;
        }
        .event-card:hover {
          transform: translateY(-5px);
          border-color: var(--border-color-glow);
          box-shadow: 0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 15px rgba(99, 102, 241, 0.1);
        }
        .selected-card {
          border-color: var(--color-primary);
          background: rgba(99, 102, 241, 0.08);
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
        }
        .event-info {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }
        .event-title {
          font-size: 1.25rem;
          color: var(--text-primary);
          line-height: 1.3;
        }
        .event-detail {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .detail-icon {
          color: var(--color-secondary);
        }
        .event-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: auto;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
        }
        .seats-count-container {
          display: flex;
          flex-direction: column;
        }
        .seats-left {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .seats-label {
          font-size: 0.7rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .select-btn {
          font-size: 0.85rem;
          padding: 0.5rem 1rem;
        }
        .no-results {
          padding: 3rem;
          text-align: center;
          color: var(--text-secondary);
        }
        .sold-out-card {
          opacity: 0.7;
        }
        .sold-out-badge {
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          background: rgba(244, 63, 94, 0.15);
          color: var(--color-booked);
          border: 1px solid rgba(244, 63, 94, 0.3);
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          letter-spacing: 0.05em;
        }
      `}</style>
    </div>
  );
}
