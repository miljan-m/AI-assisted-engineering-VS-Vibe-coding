export function formatTodayDdMmYyyy() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${dd}-${mm}-${yyyy}`;
}

export function formatTodayIso() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${yyyy}-${mm}-${dd}`;
}

export function isoToDdMmYyyy(isoValue) {
  if (typeof isoValue !== 'string') {
    return '';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoValue.trim());
  if (!match) {
    return '';
  }
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function ddMmYyyyToIso(ddMmYyyy) {
  const parsed = parseDdMmYyyy(ddMmYyyy);
  if (!parsed) {
    return '';
  }
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const yyyy = String(parsed.getFullYear());
  return `${yyyy}-${mm}-${dd}`;
}

export function parseDdMmYyyy(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1) {
    return null;
  }

  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }

  return candidate;
}

export function isBeforeToday(dateObj) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return dateObj.getTime() < todayStart.getTime();
}

export function validateCreateTaskForm({ title, description, dueDate, priority }) {
  const errors = {};

  const trimmedTitle = (title ?? '').trim();
  if (trimmedTitle.length < 1) {
    errors.title = 'Naslov je obavezan i ne može biti prazan.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Naslov može imati najviše 100 znakova nakon uklanjanja razmaka.';
  }

  if (description && description.length > 500) {
    errors.description = 'Opis može imati najviše 500 znakova.';
  }

  const trimmedDate = (dueDate ?? '').trim();
  const parsedDate = parseDdMmYyyy(trimmedDate);
  if (!parsedDate) {
    errors.dueDate = 'Rok mora biti validan kalendarski datum u formatu DD-MM-GGGG.';
  } else if (isBeforeToday(parsedDate)) {
    errors.dueDate = 'Rok ne sme biti pre današnjeg datuma.';
  }

  const normalizedPriority = (priority ?? '').toLowerCase();
  if (!['low', 'medium', 'high'].includes(normalizedPriority)) {
    errors.priority = 'Prioritet mora biti low, medium ili high.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateEditTaskForm({ title, description, priority }) {
  const errors = {};

  const trimmedTitle = (title ?? '').trim();
  if (trimmedTitle.length < 1) {
    errors.title = 'Naslov je obavezan i ne može biti prazan.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Naslov može imati najviše 100 znakova nakon uklanjanja razmaka.';
  }

  if (description && description.length > 500) {
    errors.description = 'Opis može imati najviše 500 znakova.';
  }

  const normalizedPriority = (priority ?? '').toLowerCase();
  if (!['low', 'medium', 'high'].includes(normalizedPriority)) {
    errors.priority = 'Prioritet mora biti low, medium ili high.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export const PRIORITY_LABELS = {
  low: 'Nizak',
  medium: 'Srednji',
  high: 'Visok',
};
