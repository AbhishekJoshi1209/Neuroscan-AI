const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json();

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err.name === 'TypeError') throw new Error('Network error — server may be offline');
    throw err;
  }
}

export const api = {
  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  updateLanguage: (language) => request('/auth/language', { method: 'PUT', body: JSON.stringify({ language }) }),

  // Tests
  createSession: (type = 'full') => request('/tests/session', { method: 'POST', body: JSON.stringify({ session_type: type }) }),
  submitTest: (data) => request('/tests/submit', { method: 'POST', body: JSON.stringify(data) }),
  completeSession: (id) => request(`/tests/session/${id}/complete`, { method: 'PUT' }),
  getSession: (id) => request(`/tests/session/${id}`),

  // Results
  getHistory: () => request('/results/history'),
  getSessionDetail: (id) => request(`/results/session/${id}`),
  getLatest: () => request('/results/latest'),
  getStats: () => request('/results/stats'),
};
