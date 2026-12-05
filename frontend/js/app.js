// Utilidades compartidas: DOM seguro, etiquetas, diálogo de confirmación,
// selector de estado y estado del sistema (API, BD e IA). Requiere api.js antes.
(function () {
  'use strict';

  const STATUS = { pendiente: 'Pendiente', en_proceso: 'En proceso', resuelta: 'Resuelta' };
  const PRIORITY = { baja: 'Baja', media: 'Media', alta: 'Alta', critica: 'Crítica' };
  const CATEGORY = {
    red: 'Red',
    base_de_datos: 'Base de datos',
    backend: 'Backend',
    frontend: 'Frontend',
    infraestructura: 'Infraestructura',
    seguridad: 'Seguridad',
    otro: 'Otro',
  };

  // Crea elementos usando solo textContent: nunca innerHTML con datos externos.
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else e.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid);
    return e;
  }

  function formatDate(iso) {
    if (!iso) return 'Sin fecha';
    const d = new Date(iso);
    return isNaN(d) ? 'Sin fecha' : d.toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' });
  }

  const statusLabel = (v) => STATUS[v] || v || 'Sin estado';
  const priorityLabel = (v) => (v ? PRIORITY[v] || v : 'Sin analizar');
  const categoryLabel = (v) => (v ? CATEGORY[v] || v : 'Sin analizar');

  function statusBadge(v) {
    return h('span', { class: `badge st-${v}`, text: statusLabel(v) });
  }
  function priorityBadge(v) {
    return h('span', { class: `badge ${v ? 'pr-' + v : 'pr-none'}`, text: `Prioridad: ${priorityLabel(v)}` });
  }

  function confirmDialog(message, confirmLabel) {
    return new Promise((resolve) => {
      const d = h(
        'dialog',
        { class: 'dialog', 'aria-labelledby': 'dlg-title' },
        h('h2', { id: 'dlg-title', text: 'Confirmar acción' }),
        h('p', { text: message }),
        h(
          'div',
          { class: 'actions' },
          h('button', { type: 'button', class: 'btn secondary', autofocus: true, text: 'Cancelar', onclick: () => d.close('cancel') }),
          h('button', { type: 'button', class: 'btn danger', text: confirmLabel || 'Eliminar', onclick: () => d.close('ok') })
        )
      );
      d.addEventListener('close', () => {
        const ok = d.returnValue === 'ok';
        d.remove();
        resolve(ok);
      });
      document.body.append(d);
      d.showModal();
    });
  }

  // Selector de estado con PATCH. onDone(actualizada, error) avisa a la página.
  function statusSelect(item, onDone) {
    const sel = h(
      'select',
      { 'aria-label': `Estado de la incidencia ${item.id}` },
      Object.entries(STATUS).map(([k, label]) => h('option', { value: k, text: label }))
    );
    sel.value = item.status;
    let current = item.status;
    sel.addEventListener('change', async () => {
      sel.disabled = true;
      try {
        const updated = await Api.setStatus(item.id, sel.value);
        current = updated.status;
        item.status = updated.status;
        if (onDone) onDone(updated, null);
      } catch (e) {
        sel.value = current;
        if (onDone) onDone(null, e);
      } finally {
        sel.disabled = false;
      }
    });
    return sel;
  }

  // ---- Estado del sistema ----
  const health = { api: null, ai: null };

  function paint() {
    const set = (id, value, okText, badText) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('ok', 'bad');
      if (value === null) {
        el.textContent = 'Comprobando…';
        return;
      }
      el.classList.add(value ? 'ok' : 'bad');
      el.textContent = value ? okText : badText;
    };
    set('status-api', health.api, 'API y BD: disponibles', 'API o BD: no disponibles');
    set('status-ai', health.ai, 'IA: disponible', 'IA: no disponible');
    set('panel-api', health.api, 'Disponibles', 'No disponibles');
    set('panel-ai', health.ai, 'Disponible', 'No disponible');
    document.dispatchEvent(new CustomEvent('ui:health', { detail: { ...health } }));
  }

  async function checkHealth() {
    const [a, i] = await Promise.allSettled([Api.health(), Api.healthAi()]);
    health.api = a.status === 'fulfilled';
    health.ai = i.status === 'fulfilled';
    paint();
  }

  function markNav() {
    const p = location.pathname.replace(/\/index\.html$/, '/');
    document.querySelectorAll('nav a').forEach((a) => {
      if (a.getAttribute('href') === p) a.setAttribute('aria-current', 'page');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    markNav();
    paint();
    checkHealth();
    setInterval(() => {
      if (!document.hidden) checkHealth();
    }, 10000);
  });

  window.UI = {
    h, formatDate, statusLabel, priorityLabel, categoryLabel,
    statusBadge, priorityBadge, confirmDialog, statusSelect,
    isAiAvailable: () => health.ai === true,
  };
})();
