import React, { useState, useEffect } from 'react';
import { Timer as TimerIcon, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export default function Timer({ 
  expiresAt, 
  seatNumbers, 
  onExpire, 
  onConfirmBooking, 
  isBooking, 
  onCancelHold 
}) {
  const calculateTimeLeft = () => {
    const difference = new Date(expiresAt) - new Date();
    return Math.max(0, Math.floor(difference / 1000));
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    // Initial sync
    setTimeLeft(calculateTimeLeft());

    const interval = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onExpire();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const percentage = (timeLeft / 600) * 100; // Assuming 10-minute (600s) hold

  return (
    <div className="reservation-holder glass-elevated fade-in">
      <div className="reservation-timer-section">
        <div className="timer-wrapper">
          <div className="timer-circle-container">
            <svg className="timer-svg" viewBox="0 0 100 100">
              <circle className="timer-bg-circle" cx="50" cy="50" r="45" />
              <circle 
                className="timer-progress-circle" 
                cx="50" 
                cy="50" 
                r="45" 
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * percentage) / 100}
              />
            </svg>
            <div className="timer-text-overlay">
              <TimerIcon className="timer-icon" size={18} />
              <span className="time-digits">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>

        <div className="hold-details">
          <h3>Seats Reserved Temporarily!</h3>
          <p className="hold-info">
            Seat(s) <strong>{seatNumbers.join(', ')}</strong> are held for you. Complete your payment and booking before the timer runs out.
          </p>
          {timeLeft < 60 && (
            <div className="warning-banner">
              <AlertTriangle size={14} />
              <span>Hurry! Less than 1 minute remaining.</span>
            </div>
          )}
        </div>
      </div>

      <div className="action-buttons-group">
        <button 
          onClick={onCancelHold}
          disabled={isBooking}
          className="btn btn-secondary cancel-hold-btn"
        >
          Cancel Hold
        </button>
        <button 
          onClick={onConfirmBooking}
          disabled={isBooking || timeLeft <= 0}
          className="btn btn-primary confirm-booking-btn"
        >
          <CheckCircle2 size={18} />
          {isBooking ? 'Confirming...' : 'Confirm & Book Tickets'}
        </button>
      </div>

      <style>{`
        .reservation-holder {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.75rem 2.25rem;
          margin-bottom: 2rem;
          border-color: var(--color-reserved-glow);
          box-shadow: 0 10px 30px rgba(245, 158, 11, 0.08);
          flex-wrap: wrap;
          gap: 1.5rem;
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.05), rgba(20, 27, 45, 0.7));
        }
        .reservation-timer-section {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex: 1;
          min-width: 280px;
        }
        .timer-wrapper {
          position: relative;
          width: 80px;
          height: 80px;
          flex-shrink: 0;
        }
        .timer-circle-container {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .timer-svg {
          transform: rotate(-90deg);
          width: 100%;
          height: 100%;
        }
        .timer-bg-circle {
          fill: none;
          stroke: rgba(255, 255, 255, 0.03);
          stroke-width: 6px;
        }
        .timer-progress-circle {
          fill: none;
          stroke: var(--color-reserved);
          stroke-width: 6px;
          stroke-linecap: round;
          transition: stroke-dashoffset 1s linear;
        }
        .timer-text-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .timer-icon {
          color: var(--color-reserved);
          margin-bottom: 0.1rem;
        }
        .time-digits {
          font-family: var(--font-heading);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .hold-details {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }
        .hold-details h3 {
          font-size: 1.15rem;
          color: var(--color-reserved);
        }
        .hold-info {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }
        .hold-info strong {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.08);
          padding: 0.1rem 0.4rem;
          border-radius: 4px;
        }
        .warning-banner {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin-top: 0.25rem;
          font-size: 0.75rem;
          color: #ef4444;
          font-weight: 600;
        }
        .action-buttons-group {
          display: flex;
          gap: 1rem;
          flex-shrink: 0;
          align-items: center;
        }
        .confirm-booking-btn {
          background: linear-gradient(135deg, var(--color-available), #059669);
          box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);
        }
        .confirm-booking-btn:hover:not(:disabled) {
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.5);
          transform: translateY(-2px);
        }
        .cancel-hold-btn {
          font-size: 0.85rem;
        }
      `}</style>
    </div>
  );
}
