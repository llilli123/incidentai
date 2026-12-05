(function () {
  'use strict';
  const { h, formatDate, statusBadge, priorityBadge } = UI;
  const msg = document.querySelector('#message');
  const recent = document.querySelector('#recent');
  const put = (id, v) => (document.getElementById(id).textContent = String(v));

  async function load() {
    try {
      const rows = await Api.list();
      put('stat-total', rows.length);
      put('stat-pendiente', rows.filter((r) => r.status === 'pendiente').length);
      put('stat-en_proceso', rows.filter((r) => r.status === 'en_proceso').length);
      put('stat-resuelta', rows.filter((r) => r.status === 'resuelta').length);
      put('stat-analizadas', rows.filter((r) => r.analyzed_at).length);
      msg.textContent = '';

      recent.replaceChildren();
      const last = [...rows].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
      if (!last.length) {
        recent.append(h('p', { class: 'empty' }, 'Aún no hay incidencias. ', h('a', { href: '/create.html', text: 'Registra la primera.' })));
        return;
      }
      for (const item of last) {
        recent.append(
          h('article', { class: 'item' },
            h('h3', {}, h('a', { href: `/detail.html?id=${item.id}`, text: `#${item.id} · ${item.title}` })),
            h('p', { class: 'meta' }, statusBadge(item.status), ' ', priorityBadge(item.priority), ' ', h('span', { text: formatDate(item.created_at) }))
          )
        );
      }
    } catch (e) {
      msg.textContent = `No se pudieron cargar las incidencias. ${e.message}`;
    }
  }
  load();
})();
