import { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTask,
  updateTask,
} from './api/tasksApi';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTasks({
        status: statusFilter,
        priority: priorityFilter,
        search,
      });
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Greška pri učitavanju zadataka.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreate(payload) {
    await createTask(payload);
    await loadTasks();
  }

  async function handleToggle(id) {
    try {
      await toggleTask(id);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Promena statusa nije uspela.');
    }
  }

  async function handleUpdate(id, payload) {
    await updateTask(id, payload);
    await loadTasks();
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message || 'Brisanje nije uspelo.');
    }
  }

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const activeCount = totalCount - completedCount;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Praćenje zadataka</h1>
          <p className="subtitle">.NET 10 Minimal API + React (JavaScript)</p>
        </div>
        <div className="stats">
          <div className="stat-pill">
            <span className="stat-value">{totalCount}</span>
            <span className="stat-label">Prikazano</span>
          </div>
          <div className="stat-pill">
            <span className="stat-value">{activeCount}</span>
            <span className="stat-label">Aktivni</span>
          </div>
          <div className="stat-pill">
            <span className="stat-value">{completedCount}</span>
            <span className="stat-label">Završeni</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <TaskForm onCreate={handleCreate} disabled={false} />

        <section className="card filters-bar">
          <div className="filter-tabs" role="tablist" aria-label="Filter statusa">
            {[
              { id: 'all', label: 'Svi' },
              { id: 'active', label: 'Aktivni' },
              { id: 'completed', label: 'Završeni' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${statusFilter === tab.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <select
              aria-label="Filter prioriteta"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">Svi prioriteti</option>
              <option value="High">Visok</option>
              <option value="Medium">Srednji</option>
              <option value="Low">Nizak</option>
            </select>

            <input
              type="search"
              placeholder="Pretraži zadatke..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
            <button type="button" className="btn btn-ghost" onClick={loadTasks}>
              Pokušaj ponovo
            </button>
          </div>
        )}

        {loading ? (
          <div className="card empty-state">Učitavanje zadataka...</div>
        ) : tasks.length === 0 ? (
          <div className="card empty-state">
            Nema zadataka za izabrane filtere.
          </div>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
