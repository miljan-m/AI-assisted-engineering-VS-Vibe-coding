import { PRIORITY_LABELS } from '../utils/taskHelpers';
import './TaskList.css';

export function TaskList({
  tasks,
  isLoading,
  busyTaskId,
  onToggleDone,
  onViewDetails,
  onEditTask,
  onDeleteTask,
}) {
  if (isLoading) {
    return <div className="task-list-empty">Učitavanje zadataka...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="task-list-empty">
        Nema zadataka koji odgovaraju izabranim kriterijumima.
      </div>
    );
  }

  return (
    <div className="task-list-container">
      {tasks.map((task) => {
        const isBusy = busyTaskId === task.id;
        return (
          <article
            key={task.id}
            className={`task-card ${task.done ? 'task-card--done' : ''}`}
          >
            <div className="task-card-main">
              <input
                type="checkbox"
                className="task-status-checkbox"
                checked={task.done}
                disabled={isBusy}
                onChange={() => onToggleDone(task)}
                aria-label={`Označi zadatak "${task.title}" kao ${task.done ? 'nezavršen' : 'završen'}`}
              />
              <div className="task-card-info">
                <h3 className={`task-card-title ${task.done ? 'task-card-title--done' : ''}`}>
                  {task.title}
                </h3>
                <div className="task-card-meta">
                  <span className={`task-badge task-badge--${task.priority}`}>
                    {PRIORITY_LABELS[task.priority] || task.priority}
                  </span>
                  <span className={`task-badge ${task.done ? 'task-badge--done' : 'task-badge--pending'}`}>
                    {task.done ? 'Završen' : 'Nezavršen'}
                  </span>
                  <span className="task-due-date">Rok: {task.dueDate}</span>
                </div>
              </div>
            </div>

            <div className="task-card-actions">
              <button
                type="button"
                className="task-action-btn"
                disabled={isBusy}
                onClick={() => onViewDetails(task.id)}
              >
                Detalji
              </button>
              <button
                type="button"
                className="task-action-btn"
                disabled={isBusy}
                onClick={() => onEditTask(task)}
              >
                Izmeni
              </button>
              <button
                type="button"
                className="task-action-btn task-action-btn--danger"
                disabled={isBusy}
                onClick={() => onDeleteTask(task)}
              >
                Obriši
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
