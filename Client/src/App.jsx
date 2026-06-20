import React, { useState, useEffect } from 'react';
import { Ticket, LogOut, RefreshCw } from 'lucide-react';
import AuthModal from './components/AuthModal';
import EventList from './components/EventList';
import SeatGrid from './components/SeatGrid';
import Timer from './components/Timer';

const API_BASE = 'http://localhost:5050/api';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('vibetickets_user') || '');
  const [token, setToken] = useState(localStorage.getItem('vibetickets_token') || '');
  
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [selectedEventData, setSelectedEventData] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [activeReservation, setActiveReservation] = useState(null);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [isLoadingSeats, setIsLoadingSeats] = useState(false);
  const [isReserving, setIsReserving] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const handleLoginSuccess = (newToken, username) => {
    localStorage.setItem('vibetickets_user', username);
    localStorage.setItem('vibetickets_token', newToken);
    setUser(username);
    setToken(newToken);
    showToast(`Successfully logged in as ${username}!`, 'success');
  };

  const handleLogout = (forced = false) => {
    localStorage.removeItem('vibetickets_user');
    localStorage.removeItem('vibetickets_token');
    setUser('');
    setToken('');
    setSelectedEventId(null);
    setSelectedEventData(null);
    setSelectedSeats([]);
    setActiveReservation(null);
    
    if (forced) {
      showToast('Session expired. Please log in again.', 'error');
    } else {
      showToast('Logged out successfully.', 'info');
    }
  };

  const authFetch = async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { ...options, headers });
    
    if (response.status === 401) {
      handleLogout(true);
      throw new Error('Unauthorized');
    }
    
    return response;
  };

  const fetchEvents = async () => {
    setIsLoadingEvents(true);
    try {
      const res = await fetch(`${API_BASE}/events`);
      if (!res.ok) throw new Error('Failed to load events');
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error(err);
      if (err.message !== 'Unauthorized') {
        showToast('Could not load events. Make sure server is running.', 'error');
      }
    } finally {
      setIsLoadingEvents(false);
    }
  };

  const fetchEventSeats = async (eventId) => {
    if (!eventId) return;
    setIsLoadingSeats(true);
    try {
      const res = await fetch(`${API_BASE}/events/${eventId}`);
      if (!res.ok) throw new Error('Failed to load seat details');
      const data = await res.json();
      setSelectedEventData(data);
    } catch (err) {
      console.error(err);
      if (err.message !== 'Unauthorized') {
        showToast('Could not load seat map. Please try again.', 'error');
      }
    } finally {
      setIsLoadingSeats(false);
    }
  };

  useEffect(() => {
    if (user && token) {
      fetchEvents();
    }
  }, [user, token]);

  useEffect(() => {
    if (selectedEventId) {
      fetchEventSeats(selectedEventId);
      setSelectedSeats([]);
    }
  }, [selectedEventId]);

  const handleToggleSeat = (seatNumber) => {
    if (activeReservation) {
      showToast('You already have an active seat hold. Book or cancel it first.', 'info');
      return;
    }
    setSelectedSeats((prev) => 
      prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber]
    );
  };

  // Handle reserving seats
  const handleReserve = async () => {
    if (selectedSeats.length === 0) return;
    setIsReserving(true);
    try {
      const res = await authFetch(`${API_BASE}/reserve`, {
        method: 'POST',
        body: JSON.stringify({
          eventId: selectedEventId,
          seatNumbers: selectedSeats
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to reserve seats.');
      }

      // Successful reservation
      setActiveReservation({
        id: data.reservationId,
        expiresAt: data.expiresAt,
        seatNumbers: data.seatNumbers,
        eventId: selectedEventId
      });
      setSelectedSeats([]);
      showToast('Seats reserved! Complete your booking before timer runs out.', 'success');
      
      // Refresh seat/event states
      await fetchEventSeats(selectedEventId);
      await fetchEvents();
    } catch (err) {
      if (err.message !== 'Unauthorized') {
        showToast(err.message, 'error');
        await fetchEventSeats(selectedEventId);
      }
    } finally {
      setIsReserving(false);
    }
  };

  // Confirm booking
  const handleConfirmBooking = async () => {
    if (!activeReservation) return;
    setIsBooking(true);
    try {
      const res = await authFetch(`${API_BASE}/bookings`, {
        method: 'POST',
        body: JSON.stringify({
          reservationId: activeReservation.id
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to confirm booking.');
      }

      showToast('Booking confirmed! Your tickets have been booked.', 'success');
      setActiveReservation(null);
      
      // Refresh states
      await fetchEventSeats(selectedEventId);
      await fetchEvents();
    } catch (err) {
      if (err.message !== 'Unauthorized') {
        showToast(err.message, 'error');
        setActiveReservation(null);
        await fetchEventSeats(selectedEventId);
        await fetchEvents();
      }
    } finally {
      setIsBooking(false);
    }
  };

  // Cancel hold/expiration
  const handleCancelHold = async () => {
    setActiveReservation(null);
    showToast('Reservation hold released.', 'info');
    await fetchEventSeats(selectedEventId);
    await fetchEvents();
  };

  const handleTimerExpire = () => {
    setActiveReservation(null);
    showToast('Reservation expired. Seats have been released.', 'error');
    fetchEventSeats(selectedEventId);
    fetchEvents();
  };

  if (!user || !token) {
    return <AuthModal onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      {/* App Header */}
      <header className="app-header">
        <div className="logo">
          <Ticket size={28} />
          <span>VibeTickets</span>
        </div>
        <div className="user-badge-container">
          <div className="user-badge">
            <span>Hi, <strong>{user}</strong></span>
            <button onClick={() => handleLogout(false)} className="logout-btn" title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Split View */}
      <main className="main-content">
        <div className="left-panel">
          <div className="panel-header-actions">
            <button onClick={fetchEvents} className="btn btn-secondary refresh-btn" disabled={isLoadingEvents}>
              <RefreshCw size={14} className={isLoadingEvents ? 'spinning' : ''} />
              Refresh Events
            </button>
          </div>
          <EventList 
            events={events} 
            onSelectEvent={setSelectedEventId} 
            selectedEventId={selectedEventId} 
          />
        </div>

        <div className="right-panel">
          {activeReservation && (
            <Timer
              expiresAt={activeReservation.expiresAt}
              seatNumbers={activeReservation.seatNumbers}
              onExpire={handleTimerExpire}
              onConfirmBooking={handleConfirmBooking}
              isBooking={isBooking}
              onCancelHold={handleCancelHold}
            />
          )}

          {selectedEventId ? (
            isLoadingSeats ? (
              <div className="loading-seats glass-elevated">
                <RefreshCw size={24} className="spinning" />
                <p>Loading interactive seat map...</p>
              </div>
            ) : (
              selectedEventData && (
                <SeatGrid
                  event={selectedEventData.event}
                  seats={selectedEventData.seats}
                  selectedSeats={selectedSeats}
                  onToggleSeat={handleToggleSeat}
                  onReserve={handleReserve}
                  isReserving={isReserving}
                  activeReservation={activeReservation}
                />
              )
            )
          ) : (
            <div className="empty-seat-state glass-elevated">
              <Ticket size={48} className="empty-icon animate-float" />
              <h3>No Event Selected</h3>
              <p>Choose an event from the explorer panel on the left to view seat details and make a booking reservation.</p>
            </div>
          )}
        </div>
      </main>

      {/* Toast Notification Mount */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <style>{`
        .main-content {
          display: grid;
          grid-template-columns: 1.1fr 1.3fr;
          gap: 2rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .main-content {
            grid-template-columns: 1fr;
          }
        }
        .panel-header-actions {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 1rem;
        }
        .refresh-btn {
          font-size: 0.8rem;
          padding: 0.4rem 0.8rem;
        }
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .logout-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: var(--transition-smooth);
        }
        .logout-btn:hover {
          color: var(--color-booked);
        }
        .loading-seats {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 5rem;
          gap: 1rem;
          color: var(--text-secondary);
        }
        .empty-seat-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 6rem 3rem;
          gap: 1rem;
        }
        .empty-icon {
          color: var(--color-primary);
          opacity: 0.4;
          margin-bottom: 0.5rem;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .empty-seat-state h3 {
          font-size: 1.5rem;
          color: var(--text-primary);
        }
        .empty-seat-state p {
          font-size: 0.95rem;
          color: var(--text-secondary);
          max-width: 360px;
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
}
