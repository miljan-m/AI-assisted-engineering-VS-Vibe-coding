const API_BASE = '/api/tasks';

async function handleResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || `Greška na serveru (${response.status})`);
  }

  return data;
}

export async function fetchTasks({ status, priority, search } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (priority && priority !== 'all') params.set('priority', priority);
  if (search?.trim()) params.set('search', search.trim());

  const query = params.toString();
  const url = query ? `${API_BASE}?${query}` : API_BASE;

  const response = await fetch(url);
  return handleResponse(response);
}

export async function createTask(payload) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function updateTask(id, payload) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function toggleTask(id) {
  const response = await fetch(`${API_BASE}/${id}/toggle`, {
    method: 'PATCH',
  });
  return handleResponse(response);
}

export async function deleteTask(id) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}
