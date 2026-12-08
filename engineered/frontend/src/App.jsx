import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTaskById,
  fetchTasks,
  patchTask,
} from './api/tasksApi';
import { EditTaskModal } from './components/EditTaskModal';
import { NotificationPopup } from './components/NotificationPopup';
import { Pagination } from './components/Pagination';
import { TaskDetailModal } from './components/TaskDetailModal';
import { TaskFilters } from './components/TaskFilters';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { parseDdMmYyyy } from './utils/taskHelpers';
import './App.css';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [doneFilter, setDoneFilter] = useState('all');
  const [dueDateFilter, setDueDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [isCreating, setIsCreating] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);

  const [detailModal, setDetailModal] = useState({
    isOpen: false,
    task: null,
    isLoading: false,
    error: '',
  });
  const [editingTask, setEditingTask] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [notification, setNotification] = useState(null);

  const effectiveDueDate = useMemo(() => {
    const trimmed = dueDateFilter.trim();
    if (!trimmed) {
      return '';
    }
    return parseDdMmYyyy(trimmed) ? trimmed : null;
  }, [dueDateFilter]);

  const loadTasks = useCallback(async () => {
    if (effectiveDueDate === null) {
      return;
    }

    setIsLoading(true);
    setListError('');
    try {
      const data = await fetchTasks({
        done: doneFilter,
        dueDate: effectiveDueDate,
        sort: sortOrder,
      });
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      setListError(error.message || 'Greška prilikom učitavanja zadataka.');
    } finally {
      setIsLoading(false);
    }
  }, [doneFilter, effectiveDueDate, sortOrder]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage !== safeCurrentPage) {
      setCurrentPage(safeCurrentPage);
    }
  }, [currentPage, safeCurrentPage]);

  const paginatedTasks = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return tasks.slice(start, start + pageSize);
  }, [tasks, safeCurrentPage, pageSize]);

  async function handleCreateTask(payload) {
    setIsCreating(true);
    try {
      const created = await createTask(payload);
      await loadTasks();
      setNotification({
        type: 'success',
        title: 'Zadatak dodat',
        message: `Zadatak "${created.title}" je uspešno kreiran.`,
      });
    } finally {
      setIsCreating(false);
    }
  }

  async function handleToggleDone(task) {
    setBusyTaskId(task.id);
    try {
      await patchTask(task.id, { done: !task.done });
      await loadTasks();
    } catch (error) {
      setNotification({
        type: 'error',
        title: 'Greška pri promeni statusa',
        message: error.message || 'Nije moguće promeniti status zadatka.',
      });
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleViewDetails(taskId) {
    setDetailModal({
      isOpen: true,
      task: null,
      isLoading: true,
      error: '',
    });

    try {
      const task = await fetchTaskById(taskId);
      setDetailModal({
        isOpen: true,
        task,
        isLoading: false,
        error: '',
      });
    } catch (error) {
      setDetailModal({
        isOpen: true,
        task: null,
        isLoading: false,
        error: error.message || 'Nije moguće učitati detalje zadatka.',
      });
    }
  }

  async function handleSaveEdit(taskId, payload) {
    setIsSavingEdit(true);
    try {
      const updated = await patchTask(taskId, payload);
      setEditingTask(null);
      await loadTasks();
      setNotification({
        type: 'success',
        title: 'Zadatak izmenjen',
        message: `Zadatak "${updated.title}" je uspešno ažuriran.`,
      });
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleDeleteTask(task) {
    setBusyTaskId(task.id);
    try {
      await deleteTask(task.id);
      await loadTasks();
      setNotification({
        type: 'success',
        title: 'Zadatak obrisan',
        message: `Zadatak "${task.title}" je uspešno obrisan.`,
      });
    } catch (error) {
      setNotification({
        type: 'error',
        title: 'Greška pri brisanju',
        message: error.message || 'Nije moguće obrisati zadatak.',
      });
    } finally {
      setBusyTaskId(null);
    }
  }

  function handleDoneFilterChange(value) {
    setDoneFilter(value);
    setCurrentPage(1);
  }

  function handleDueDateFilterChange(value) {
    setDueDateFilter(value);
    setCurrentPage(1);
  }

  function handleSortOrderChange(value) {
    setSortOrder(value);
    setCurrentPage(1);
  }

  function handlePageSizeChange(newSize) {
    setPageSize(newSize);
    setCurrentPage(1);
  }

  return (
    <div className="app-shell">
      <NotificationPopup
        notification={notification}
        onClose={() => setNotification(null)}
      />

      <header className="app-header">
        <h1 className="app-title">Praćenje zadataka</h1>
        <p className="app-subtitle">
          Upravljanje zadacima sa filtriranjem, sortiranjem po roku i paginacijom
        </p>
      </header>

      <div className="app-layout">
        <TaskForm onCreateTask={handleCreateTask} isSubmitting={isCreating} />

        <main className="app-main">
          <TaskFilters
            doneFilter={doneFilter}
            dueDateFilter={dueDateFilter}
            sortOrder={sortOrder}
            onDoneFilterChange={handleDoneFilterChange}
            onDueDateFilterChange={handleDueDateFilterChange}
            onSortOrderChange={handleSortOrderChange}
          />

          {listError && (
            <div className="app-error-banner" role="alert">
              {listError}
            </div>
          )}

          <TaskList
            tasks={paginatedTasks}
            isLoading={isLoading}
            busyTaskId={busyTaskId}
            onToggleDone={handleToggleDone}
            onViewDetails={handleViewDetails}
            onEditTask={(task) => setEditingTask(task)}
            onDeleteTask={handleDeleteTask}
          />

          <Pagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            totalItems={tasks.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </main>
      </div>

      <TaskDetailModal
        isOpen={detailModal.isOpen}
        task={detailModal.task}
        isLoading={detailModal.isLoading}
        error={detailModal.error}
        onClose={() =>
          setDetailModal({ isOpen: false, task: null, isLoading: false, error: '' })
        }
      />

      <EditTaskModal
        task={editingTask}
        isSaving={isSavingEdit}
        onSave={handleSaveEdit}
        onClose={() => setEditingTask(null)}
      />
    </div>
  );
}
