(function () {
  'use strict';
  const { h, formatDate, statusBadge, priorityBadge, categoryLabel, statusSelect, confirmDialog } = UI;
  const list = document.querySelector('#incidents');
  const msg = document.querySelector('#message');
  const fStatus = document.querySelector('#filter-status');
  const fText = document.querySelector('#filter-text');
  let rows = [];

  function say(text, kind) {
    msg.className = 'notice' + (kind ? ' ' + kind : '');
    msg.textContent = text;
  }

  async function remove(item) {
    const ok = await confirmDialog(`¿Eliminar la incidencia #${item.id} "${item.title}"? Esta acción no se puede deshacer.`);
    if (!ok) return;
    try {
      await Api.remove(item.id);
      say(`Incidencia #${item.id} eliminada.`, 'success');
    } catch (e) {
      say(`No se pudo eliminar. ${e.message}`, 'error');
    }
    await load(true);
  }

  function card(item) {
    return h('article', { class: 'item' },
      h('h3', {}, h('a', { href: `/detail.html?id=${item.id}`, text: `#${item.id} · ${item.title}` })),
      h('p', { class: 'meta' },
        statusBadge(item.status), ' ', priorityBadge(item.priority),
        ' ', h('span', { text: `Categoría: ${categoryLabel(item.category)}` }),
        ' ', h('span', { text: formatDate(item.created_at) })),
      h('div', { class: 'actions' },
        h('label', { class: 'inline' }, 'Estado ',
          statusSelect(item, (updated, err) => {
            if (err) say(`No se cambió el estado. ${err.message}`, 'error');
            else { say(`Estado de #${item.id} actualizado.`, 'success'); render(); }
          })),
        h('a', { class: 'btn secondary', href: `/detail.html?id=${item.id}`, text: 'Ver detalle' }),
        h('button', { type: 'button', class: 'btn danger', text: 'Eliminar', onclick: () => remove(item) }))
    );
  }

  function render() {
    const q = fText.value.trim().toLowerCase();
    const s = fStatus.value;
    const shown = rows.filter((r) =>
      (!s || r.status === s) && (!q || `${r.title} ${r.description}`.toLowerCase().includes(q)));
    list.replaceChildren();
    if (!rows.length) {
      list.append(h('p', { class: 'empty' }, 'No hay incidencias registradas. ', h('a', { href: '/create.html', text: 'Crear una.' })));
    } else if (!shown.length) {
      list.append(h('p', { class: 'empty', text: 'Ninguna incidencia coincide con el filtro.' }));
    } else {
      shown.forEach((r) => list.append(card(r)));
    }
  }

  async function load(keepMessage) {
    try {
      const data = await Api.list();
      rows = [...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      if (!keepMessage) say('');
      render();
    } catch (e) {
      say(`No se pudo cargar el historial. ${e.message}`, 'error');
    }
  }

  fStatus.addEventListener('change', render);
  fText.addEventListener('input', render);
  load();
})();
