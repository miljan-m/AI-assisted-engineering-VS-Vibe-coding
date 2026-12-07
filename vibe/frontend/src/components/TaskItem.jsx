import { useState } from 'react';

const PRIORITY_LABELS = {
  Low: 'Nizak',
  Medium: 'Srednji',
  High: 'Visok',
};

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const todayStr = new Date().toISOString().slice(0, 10);
  const isOverdue = !task.isCompleted && task.dueDate && task.dueDate < todayStr;

  function startEdit() {
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setDueDate(task.dueDate || '');
    setError('');
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Naziv zadatka je obavezan.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onUpdate(task.id, {
        title: trimmed,
        description: description.trim() || null,
        isCompleted: task.isCompleted,
        priority,
        dueDate: dueDate || null,
      });
      setEditing(false);
    } catch (err) {
      setError(err.message || 'Izmena nije uspela.');
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <li className="card task-item editing">
        <form onSubmit={handleSave} className="edit-form">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="field field-grow">
              <label>Naziv *</label>
              <input
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={saving}
              />
            </div>
            <div className="field">
              <label>Prioritet</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={saving}
              >
                <option value="Low">Nizak</option>
                <option value="Medium">Srednji</option>
                <option value="High">Visok</option>
              </select>
            </div>
            <div className="field">
              <label>Rok</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={saving}
              />
            </div>
          </div>
          <div className="field">
            <label>Opis</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={saving}
            />
          </div>
          <div className="edit-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Čuvanje...' : 'Sačuvaj'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Otkaži
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`card task-item ${task.isCompleted ? 'completed' : ''}`}>
      <div className="task-main">
        <input
          type="checkbox"
          className="task-checkbox"
          checked={task.isCompleted}
          onChange={() => onToggle(task.id)}
          aria-label={`Označi "${task.title}" kao ${task.isCompleted ? 'aktivan' : 'završen'}`}
        />

        <div className="task-content">
          <div className="task-header">
            <span className="task-title">{task.title}</span>
            <span className={`badge badge-${task.priority.toLowerCase()}`}>
              {PRIORITY_LABELS[task.priority] || task.priority}
            </span>
            {task.dueDate && (
              <span className={`badge badge-date ${isOverdue ? 'overdue' : ''}`}>
                Rok: {task.dueDate}
              </span>
            )}
          </div>
          {task.description && <p className="task-desc">{task.description}</p>}
        </div>
      </div>

      <div className="task-actions">
        <button type="button" className="btn btn-ghost" onClick={startEdit}>
          Izmeni
        </button>
        <button
          type="button"
          className="btn btn-danger-ghost"
          onClick={() => onDelete(task.id)}
        >
          Obriši
        </button>
      </div>
    </li>
  );
}
