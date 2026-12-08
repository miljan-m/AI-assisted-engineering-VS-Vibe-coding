const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5080').replace(/\/$/, '');

async function parseErrorMessage(response, fallbackMessage) {
  try {
    const data = await response.json();
    if (data && typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
    if (data && typeof data.title === 'string' && data.title.trim()) {
      return data.title;
    }
  } catch {
    // Ignore JSON parse error when body is empty or non-JSON
  }
  return `${fallbackMessage} (status ${response.status})`;
}

async function requestJson(path, options = {}, fallbackError = 'Greška u komunikaciji sa serverom') {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error('Nije moguće povezati se sa serverom. Proverite da li je backend pokrenut.');
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response, fallbackError);
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function fetchTasks({ done = 'all', dueDate = '', sort = 'asc' } = {}) {
  const params = new URLSearchParams();
  if (done === 'true' || done === 'false') {
    params.set('done', done);
  }
  if (dueDate && dueDate.trim()) {
    params.set('dueDate', dueDate.trim());
  }
  if (sort === 'asc' || sort === 'desc') {
    params.set('sort', sort);
  }

  const query = params.toString();
  const path = query ? `/api/tasks?${query}` : '/api/tasks';
  return requestJson(path, { method: 'GET' }, 'Neuspešno učitavanje zadataka');
}

export async function fetchTaskById(id) {
  return requestJson(`/api/tasks/${id}`, { method: 'GET' }, 'Neuspešno učitavanje detalja zadatka');
}

export async function createTask(payload) {
  return requestJson(
    '/api/tasks',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    'Neuspešno kreiranje zadatka'
  );
}

export async function patchTask(id, payload) {
  return requestJson(
    `/api/tasks/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    'Neuspešna izmena zadatka'
  );
}

export async function deleteTask(id) {
  return requestJson(
    `/api/tasks/${id}`,
    {
      method: 'DELETE',
    },
    'Neuspešno brisanje zadatka'
  );
}
