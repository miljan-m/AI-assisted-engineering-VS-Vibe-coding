import { useState } from 'react';

export default function TaskForm({ onCreate, disabled }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Unesite naziv zadatka.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onCreate({
        title: trimmed,
        description: description.trim() || null,
        priority,
        dueDate: dueDate || null,
      });
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setDueDate('');
    } catch (err) {
      setError(err.message || 'Nije uspelo dodavanje zadatka.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card task-form" onSubmit={handleSubmit}>
      <h2>Novi zadatak</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-row">
        <div className="field field-grow">
          <label htmlFor="task-title">Naziv *</label>
          <input
            id="task-title"
            type="text"
            maxLength={120}
            placeholder="Npr. Završiti dokumentaciju..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={disabled || submitting}
          />
        </div>

        <div className="field">
          <label htmlFor="task-priority">Prioritet</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={disabled || submitting}
          >
            <option value="Low">Nizak</option>
            <option value="Medium">Srednji</option>
            <option value="High">Visok</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="task-due">Rok</label>
          <input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={disabled || submitting}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="task-desc">Opis (opciono)</label>
        <textarea
          id="task-desc"
          rows={2}
          placeholder="Dodatni detalji o zadatku..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={disabled || submitting}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={disabled || submitting}>
          {submitting ? 'Dodavanje...' : '+ Dodaj zadatak'}
        </button>
      </div>
    </form>
  );
}
