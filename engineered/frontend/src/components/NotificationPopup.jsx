import { useEffect } from 'react';
import './NotificationPopup.css';

export function NotificationPopup({ notification, onClose }) {
  useEffect(() => {
    if (!notification) {
      return undefined;
    }

    const timer = setTimeout(() => {
      onClose();
    }, 4500);

    return () => clearTimeout(timer);
  }, [notification, onClose]);

  if (!notification) {
    return null;
  }

  const variantClass =
    notification.type === 'error' ? 'notification-card--error' : 'notification-card--success';

  return (
    <div className="notification-overlay" role="dialog" aria-live="polite" aria-label="Obaveštenje">
      <div className={`notification-card ${variantClass}`}>
        <div className="notification-content">
          <p className="notification-title">{notification.title}</p>
          <p className="notification-message">{notification.message}</p>
        </div>
        <button
          type="button"
          className="notification-close"
          onClick={onClose}
          aria-label="Zatvori obaveštenje"
        >
          ×
        </button>
      </div>
    </div>
  );
}
