import { PRIORITY_LABELS } from '../utils/taskHelpers';
import './TaskDetailModal.css';

export function TaskDetailModal({ isOpen, task, isLoading, error, onClose }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Detalji zadatka">
      <div className="modal-dialog">
        <div className="modal-header">
          <h2 className="modal-title">Detalji zadatka</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Zatvori detalje"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          {isLoading && <p className="detail-value">Učitavanje detalja...</p>}

          {!isLoading && error && (
            <div className="detail-error" role="alert">
              {error}
            </div>
          )}

          {!isLoading && !error && task && (
            <>
              <div className="detail-row">
                <span className="detail-label">ID</span>
                <span className="detail-value">#{task.id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Naslov</span>
                <span className="detail-value">{task.title}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Opis</span>
                <span className="detail-value">
                  {task.description ? task.description : 'Nema opisa'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Rok</span>
                <span className="detail-value">{task.dueDate}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Prioritet</span>
                <span className="detail-value">
                  {PRIORITY_LABELS[task.priority] || task.priority}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  {task.done ? 'Završen' : 'Nezavršen'}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-secondary-btn" onClick={onClose}>
            Zatvori
          </button>
        </div>
      </div>
    </div>
  );
}
