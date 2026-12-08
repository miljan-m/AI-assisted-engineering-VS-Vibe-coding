import { useState } from 'react';
import {
  formatTodayDdMmYyyy,
  formatTodayIso,
  validateCreateTaskForm,
} from '../utils/taskHelpers';
import { DatePickerField } from './DatePickerField';
import './TaskForm.css';

export function TaskForm({ onCreateTask, isSubmitting }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(formatTodayDdMmYyyy());
  const [priority, setPriority] = useState('medium');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError('');

    const validation = validateCreateTaskForm({ title, description, dueDate, priority });
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    try {
      await onCreateTask({
        title: title.trim(),
        description: description === '' ? null : description,
        dueDate: dueDate.trim(),
        priority,
      });

      setTitle('');
      setDescription('');
      setDueDate(formatTodayDdMmYyyy());
      setPriority('medium');
    } catch (error) {
      setApiError(error.message || 'Greška prilikom dodavanja zadatka.');
    }
  }

  return (
    <section className="task-form-card" aria-label="Dodavanje zadatka">
      <h2 className="task-form-heading">Novi zadatak</h2>
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        {apiError && (
          <div className="form-api-error" role="alert">
            {apiError}
          </div>
        )}

        <div className="form-field">
          <label className="form-label" htmlFor="create-title">
            Naslov *
          </label>
          <input
            id="create-title"
            type="text"
            className={`form-input ${fieldErrors.title ? 'form-input--invalid' : ''}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Unesite jedinstven naslov (1–100 znakova)"
            maxLength={120}
          />
          {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="create-description">
            Opis (opciono)
          </label>
          <textarea
            id="create-description"
            className={`form-textarea ${fieldErrors.description ? 'form-textarea--invalid' : ''}`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Dodatni opis zadatka (do 500 znakova)"
          />
          <span className="form-hint">{description.length}/500 znakova</span>
          {fieldErrors.description && <p className="field-error">{fieldErrors.description}</p>}
        </div>

        <div className="task-form-row">
          <div className="form-field">
            <label className="form-label" htmlFor="create-due-date">
              Rok (DD-MM-GGGG) *
            </label>
            <DatePickerField
              id="create-due-date"
              value={dueDate}
              onChange={setDueDate}
              minIso={formatTodayIso()}
              isInvalid={Boolean(fieldErrors.dueDate)}
              ariaLabel="Izaberi rok zadatka iz kalendara"
            />
            {fieldErrors.dueDate && <p className="field-error">{fieldErrors.dueDate}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="create-priority">
              Prioritet
            </label>
            <select
              id="create-priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Nizak</option>
              <option value="medium">Srednji</option>
              <option value="high">Visok</option>
            </select>
            {fieldErrors.priority && <p className="field-error">{fieldErrors.priority}</p>}
          </div>
        </div>

        <button type="submit" className="form-submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Dodavanje...' : 'Dodaj zadatak'}
        </button>
      </form>
    </section>
  );
}
