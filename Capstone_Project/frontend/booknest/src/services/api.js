// Local calendar date YYYY-MM-DD (avoids UTC offset mismatches with Asia/Kolkata backend)
export const day = (offsetDays = 0) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
};

export const daysBetween = (fromDateStr, toDateStr = day()) => {
  if (!fromDateStr || !toDateStr) return 0;
  const a = new Date(`${fromDateStr}T12:00:00`);
  const b = new Date(`${toDateStr}T12:00:00`);
  return Math.round((b - a) / 86400000);
};

export const dueMeta = (loan) => {
  if (!loan?.due) return { label: '—', tone: 'neutral', days: 0 };
  if (loan.status === 'returned') {
    const late = loan.returned ? daysBetween(loan.due, loan.returned) : 0;
    return late > 0
      ? { label: `Returned ${late}d late`, tone: 'danger', days: late }
      : { label: 'Returned on time', tone: 'success', days: 0 };
  }
  if (loan.status !== 'issued') return { label: loan.due, tone: 'neutral', days: 0 };
  const diff = daysBetween(day(), loan.due); // positive = days remaining, negative = overdue
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, tone: 'danger', days: diff };
  if (diff === 0) return { label: 'Due today', tone: 'warning', days: 0 };
  if (diff <= 3) return { label: `Due in ${diff}d`, tone: 'warning', days: diff };
  return { label: `${diff}d left`, tone: 'success', days: diff };
};

export const exportCsv = (filename, headers, rows) => {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const ISBN_RE = /^(?:\d{10}|\d{13})$/;
export const cleanIsbn = (s) => String(s || '').replace(/[-\s]/g, '').toUpperCase();

const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');
export const clearToken = () => {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
};
export const setToken = (token, remember) => {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem('token', token);
};

export async function api(path, method = 'GET', body, timeoutMs = 15000) {
  const token = getToken();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      signal: ctrl.signal,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    clearTimeout(timer);
    const msg =
      e.name === 'AbortError'
        ? 'The server took too long to respond. Please try again.'
        : 'Cannot reach the BookNest server. Check that the backend is running on port 8080.';
    const error = new Error(msg);
    error.status = 0;
    error.isNetwork = true;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const fallback =
      res.status === 401
        ? 'Your session has expired. Please sign in again.'
        : res.status === 403
          ? 'You do not have permission to perform this action.'
          : res.status === 404
            ? 'The requested resource was not found.'
            : res.status >= 500
              ? 'Server error occurred. Please try again in a moment.'
              : `Request failed (${res.status})`;
    const msg = (typeof data === 'object' && data?.message) || fallback;
    const error = new Error(msg);
    error.status = res.status;
    error.fields = (typeof data === 'object' && data?.errors) || {};
    throw error;
  }
  return data;
}
