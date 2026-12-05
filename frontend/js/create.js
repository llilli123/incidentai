(function () {
  'use strict';
  const { h } = UI;
  const form = document.querySelector('#incident-form');
  const title = form.elements.title;
  const description = form.elements.description;
  const msg = document.querySelector('#message');
  const count = document.querySelector('#desc-count');
  const submit = form.querySelector('button[type="submit"]');

  description.addEventListener('input', () => {
    count.textContent = `${description.value.length} / 4000`;
  });

  function validate(t, d) {
    if (!t) return 'Escribe un título.';
    if (t.length > 150) return 'El título no puede pasar de 150 caracteres.';
    if (!d) return 'Escribe una descripción.';
    if (d.length > 4000) return 'La descripción no puede pasar de 4000 caracteres.';
    return '';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const t = title.value.trim();
    const d = description.value.trim();
    const problem = validate(t, d);
    msg.className = 'notice';
    if (problem) {
      msg.classList.add('error');
      msg.textContent = problem;
      (t ? description : title).focus();
      return;
    }
    submit.disabled = true;
    msg.textContent = 'Guardando…';
    try {
      const created = await Api.create(t, d);
      form.reset();
      count.textContent = '0 / 4000';
      msg.classList.add('success');
      msg.replaceChildren(
        `Incidencia #${created.id} guardada. `,
        h('a', { href: `/detail.html?id=${created.id}`, text: 'Abrir detalle y analizar' })
      );
    } catch (e) {
      msg.classList.add('error');
      msg.textContent = `No se guardó la incidencia. ${e.message}`;
    } finally {
      submit.disabled = false;
    }
  });
})();
