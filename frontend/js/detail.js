(function () {
  'use strict';
  const { h, formatDate, statusBadge, priorityBadge, categoryLabel, statusSelect, confirmDialog, isAiAvailable } = UI;
  const root = document.querySelector('#detail');
  const msg = document.querySelector('#message');
  const id = new URLSearchParams(location.search).get('id');
  let item = null;
  let busy = false;
  let analyzeBtn = null;
  let hint = null;

  function say(text, kind) {
    msg.className = 'notice' + (kind ? ' ' + kind : '');
    msg.textContent = text;
  }

  const AI_ERRORS = {
    502: 'La IA devolvió una respuesta no válida y no se guardó. Intenta de nuevo.',
    503: 'El servicio de IA no está disponible. La incidencia sigue guardada.',
    504: 'El modelo tardó demasiado en responder. La incidencia sigue guardada; intenta de nuevo.',
  };

  function syncAnalyze() {
    if (!analyzeBtn) return;
    const ai = isAiAvailable();
    analyzeBtn.disabled = busy || !ai;
    hint.textContent = ai ? '' : 'La IA no está disponible ahora. Puedes seguir cambiando el estado o eliminando la incidencia.';
  }

  async function analyze() {
    if (busy) return;
    busy = true;
    syncAnalyze();
    say('Analizando con el modelo local. Puede tardar unos minutos…');
    try {
      await Api.analyze(item.id);
      item = await Api.get(item.id);
      say('Análisis guardado.', 'success');
      render();
    } catch (e) {
      say(AI_ERRORS[e.status] || `No se pudo analizar. ${e.message}`, 'error');
    } finally {
      busy = false;
      syncAnalyze();
    }
  }

  async function remove() {
    const ok = await confirmDialog(`¿Eliminar la incidencia #${item.id}? Esta acción no se puede deshacer.`);
    if (!ok) return;
    try {
      await Api.remove(item.id);
      location.href = '/incidents.html';
    } catch (e) {
      say(`No se pudo eliminar. ${e.message}`, 'error');
    }
  }

  function field(label, value) {
    return h('div', { class: 'field' }, h('dt', { text: label }), h('dd', { text: value || 'Sin analizar' }));
  }

  function render() {
    const analyzed = Boolean(item.analyzed_at);
    analyzeBtn = h('button', { type: 'button', class: 'btn', text: analyzed ? 'Volver a analizar' : 'Analizar con IA', onclick: analyze });
    hint = h('p', { class: 'hint', 'aria-live': 'polite' });

    root.replaceChildren(
      h('h1', { text: `#${item.id} · ${item.title}` }),
      h('p', { class: 'meta' }, statusBadge(item.status), ' ', priorityBadge(item.priority),
        ' ', h('span', { text: `Creada: ${formatDate(item.created_at)}` }),
        ' ', h('span', { text: `Actualizada: ${formatDate(item.updated_at)}` })),
      h('section', {},
        h('h2', { text: 'Descripción' }),
        h('p', { class: 'pre', text: item.description })),
      h('section', {},
        h('h2', { text: 'Análisis de IA' }),
        analyzed
          ? h('dl', {},
              field('Categoría', item.category ? categoryLabel(item.category) : null),
              field('Prioridad', item.priority ? UI.priorityLabel(item.priority) : null),
              field('Resumen', item.ai_summary),
              field('Posible causa', item.ai_possible_cause),
              field('Solución sugerida', item.ai_solution),
              field('Analizado', formatDate(item.analyzed_at)))
          : h('p', { class: 'empty', text: 'Sin analizar. Pulsa el botón para pedir una sugerencia al modelo local.' }),
        h('p', { class: 'warning', text: 'Es una sugerencia generada por IA. Revísala antes de aplicarla: la IA no ejecuta comandos ni cambia sistemas.' }),
        h('div', { class: 'actions' }, analyzeBtn), hint),
      h('section', {},
        h('h2', { text: 'Gestión' }),
        h('div', { class: 'actions' },
          h('label', { class: 'inline' }, 'Estado ',
            statusSelect(item, (updated, err) => {
              if (err) say(`No se cambió el estado. ${err.message}`, 'error');
              else { item = updated; say('Estado actualizado.', 'success'); render(); }
            })),
          h('button', { type: 'button', class: 'btn danger', text: 'Eliminar incidencia', onclick: remove })))
    );
    syncAnalyze();
  }

  async function load() {
    if (!id || !/^\d+$/.test(id)) {
      say('Falta un identificador válido. Abre una incidencia desde el historial.', 'error');
      return;
    }
    try {
      item = await Api.get(id);
      render();
    } catch (e) {
      say(e.status === 404 ? `La incidencia #${id} no existe o ya fue eliminada.` : `No se pudo cargar la incidencia. ${e.message}`, 'error');
    }
  }

  document.addEventListener('ui:health', syncAnalyze);
  load();
})();
