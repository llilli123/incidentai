// Prototipo: usa API real, no datos ficticios. Integrante 1 debe completar la UI.
const form = document.querySelector('#incident-form');
const list = document.querySelector('#incidents');
const msg = document.querySelector('#message');
async function api(path, options = {}) {
  const response = await fetch(path, {...options, headers: {'Content-Type': 'application/json', ...options.headers}});
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(typeof body.detail === 'string' ? body.detail : `Error HTTP ${response.status}`);
  }
  return response.status === 204 ? null : response.json();
}
function node(tag, value) { const el = document.createElement(tag); el.textContent = value; return el; }
async function refresh() {
  const rows = await api('/api/incidents');
  list.replaceChildren();
  if (!rows.length) list.append(node('p', 'No hay incidencias registradas.'));
  for (const item of rows) {
    const card = document.createElement('article');
    card.append(node('h3', `#${item.id} · ${item.title}`), node('p', item.description), node('p', `Estado: ${item.status}`));
    if (item.ai_summary) {
      card.append(node('p', `Categoría: ${item.category} | Prioridad: ${item.priority}`), node('p', `Resumen: ${item.ai_summary}`), node('p', `Posible causa: ${item.ai_possible_cause}`), node('p', `Solución sugerida: ${item.ai_solution}`));
    }
    const button = node('button', item.ai_summary ? 'Volver a analizar' : 'Analizar con IA');
    button.addEventListener('click', async () => {
      button.disabled = true; msg.textContent = 'Analizando con el modelo local…';
      try { await api(`/api/incidents/${item.id}/analyze`, {method:'POST'}); await refresh(); msg.textContent = 'Análisis guardado.'; }
      catch(e) { msg.textContent = e.message; } finally { button.disabled = false; }
    });
    card.append(button); list.append(card);
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault(); const button = form.querySelector('button'); button.disabled = true;
  try { await api('/api/incidents', {method:'POST', body: JSON.stringify(Object.fromEntries(new FormData(form)))}); form.reset(); await refresh(); msg.textContent = 'Incidencia guardada.'; }
  catch(e) { msg.textContent = e.message; } finally { button.disabled = false; }
});
async function checkHealth() {
  const [app, ai] = await Promise.allSettled([api('/health'), api('/health/ai')]);
  document.querySelector('#health').textContent = `API/BD: ${app.status === 'fulfilled' ? 'disponibles' : 'no disponibles'} | IA: ${ai.status === 'fulfilled' ? 'disponible' : 'no disponible'}`;
}
refresh().catch(e => msg.textContent = e.message); checkHealth();
