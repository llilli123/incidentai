// Cliente HTTP único del frontend. Todas las páginas llaman a la API desde aquí.
// Rutas relativas: Nginx hace de proxy hacia backend:8000.
(function () {
  'use strict';

  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  }

  // FastAPI devuelve detail como texto (404, 502...) o como lista (422).
  function readDetail(body, status) {
    const d = body && body.detail;
    if (typeof d === 'string') return d;
    if (Array.isArray(d) && d.length) {
      return d
        .map((e) => {
          const campo = Array.isArray(e.loc) ? e.loc[e.loc.length - 1] : '';
          return campo ? `${campo}: ${e.msg}` : e.msg;
        })
        .join('. ');
    }
    return `Error HTTP ${status}`;
  }

  async function request(path, options = {}) {
    let response;
    try {
      response = await fetch(path, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      });
    } catch (e) {
      throw new ApiError('No se pudo conectar con el servidor. Revisa que la aplicación esté activa.', 0);
    }
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new ApiError(readDetail(body, response.status), response.status);
    }
    if (response.status === 204) return null; // DELETE: sin cuerpo
    return response.json();
  }

  window.Api = {
    ApiError,
    list: () => request('/api/incidents'),
    get: (id) => request(`/api/incidents/${encodeURIComponent(id)}`),
    create: (title, description) =>
      request('/api/incidents', { method: 'POST', body: JSON.stringify({ title, description }) }),
    analyze: (id) => request(`/api/incidents/${encodeURIComponent(id)}/analyze`, { method: 'POST' }),
    setStatus: (id, status) =>
      request(`/api/incidents/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    remove: (id) => request(`/api/incidents/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    health: () => request('/health'),
    healthAi: () => request('/health/ai'),
  };
})();
