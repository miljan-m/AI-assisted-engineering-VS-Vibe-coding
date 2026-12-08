import { useEffect, useState } from 'react';
import { validateEditTaskForm } from '../utils/taskHelpers';
import './TaskDetailModal.css';
import './EditTaskModal.css';

export function EditTaskModal({ task, isSaving, onSave, onClose }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description ?? '');
      setPriority(task.priority || 'medium');
      setFieldErrors({});
      setApiError('');
    }
  }, [task]);

  if (!task) {
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError('');

    const validation = validateEditTaskForm({ title, description, priority });
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    try {
      await onSave(task.id, {
        title: title.trim(),
        description: description === '' ? '' : description,
        priority,
      });
    } catch (error) {
      setApiError(error.message || 'Greška prilikom izmene zadatka.');
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Izmena zadatka">
      <div className="modal-dialog">
        <div className="modal-header">
          <h2 className="modal-title">Izmena zadatka #{task.id}</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Zatvori izmenu"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <form className="edit-form" onSubmit={handleSubmit} noValidate>
            {apiError && (
              <div className="form-api-error" role="alert">
                {apiError}
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="edit-title">
                Naslov *
              </label>
              <input
                id="edit-title"
                type="text"
                className={`form-input ${fieldErrors.title ? 'form-input--invalid' : ''}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
              />
              {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-description">
                Opis (ostavite prazno za brisanje opisa)
              </label>
              <textarea
                id="edit-description"
                className={`form-textarea ${fieldErrors.description ? 'form-textarea--invalid' : ''}`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <span className="form-hint">{description.length}/500 znakova</span>
              {fieldErrors.description && <p className="field-error">{fieldErrors.description}</p>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="edit-priority">
                Prioritet
              </label>
              <select
                id="edit-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Nizak (low)</option>
                <option value="medium">Srednji (medium)</option>
                <option value="high">Visok (high)</option>
              </select>
              {fieldErrors.priority && <p className="field-error">{fieldErrors.priority}</p>}
            </div>

            <div className="edit-form-actions">
              <button
                type="button"
                className="modal-secondary-btn"
                onClick={onClose}
                disabled={isSaving}
              >
                Otkaži
              </button>
              <button type="submit" className="edit-save-btn" disabled={isSaving}>
                {isSaving ? 'Čuvanje...' : 'Sačuvaj izmene'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
