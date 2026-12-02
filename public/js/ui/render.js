/**
 * Capa de Interfaz / Renderizado DOM
 * Responsabilidad única: actualizar el DOM a partir de los datos recibidos.
 * No realiza peticiones fetch ni contiene lógica de persistencia.
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function setServerStatus(online, text) {
  const badge = document.getElementById('server-status-badge');
  const label = document.getElementById('server-status-text');
  badge.classList.remove('status-pill--checking', 'status-pill--online', 'status-pill--offline');
  badge.classList.add(online ? 'status-pill--online' : 'status-pill--offline');
  label.textContent = text;
}

export function renderKpis({ aprendices, programas, cursos, matriculas, calificaciones }) {
  const activos = aprendices.filter((a) => a.estado === 'Activo').length;
  const notasBajas = calificaciones.filter((c) => Number(c.nota) < 3.0).length;

  document.getElementById('kpi-aprendices').textContent = aprendices.length;
  document.getElementById('kpi-aprendices-sub').textContent = `${activos} activos · ${aprendices.length - activos} inactivos`;

  document.getElementById('kpi-oferta').textContent = `${programas.length} / ${cursos.length}`;
  document.getElementById('kpi-matriculas').textContent = matriculas.length;

  document.getElementById('kpi-notas-bajas').textContent = notasBajas;
  document.getElementById('kpi-notas-sub').textContent = `${calificaciones.length} registradas en total`;
}

/* ============================
 *  Renderizado de Aprendices
 * ============================ */

export function renderAprendicesTable(aprendices) {
  const tbody = document.getElementById('tbody-aprendices');

  if (!aprendices.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-empty">No hay aprendices que coincidan con el criterio actual.</td></tr>';
    return;
  }

  tbody.innerHTML = aprendices
    .map((aprendiz) => {
      const nombreCompleto = `${aprendiz.nombres} ${aprendiz.apellidos}`.trim();
      const esActivo = aprendiz.estado === 'Activo';
      const badgeClass = esActivo ? 'badge--active' : 'badge--inactive';
      const toggleLabel = esActivo ? 'Desactivar' : 'Activar';

      return `
        <tr>
          <td><code>${escapeHtml(aprendiz.documento)}</code></td>
          <td>
            <strong>${escapeHtml(nombreCompleto)}</strong>
            ${aprendiz.correo ? `<div class="card__subtitle">${escapeHtml(aprendiz.correo)}</div>` : ''}
          </td>
          <td>${escapeHtml(aprendiz.ciudad)}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(aprendiz.estado)}</span></td>
          <td class="col-actions">
            <div class="row-actions">
              <button
                type="button"
                class="btn btn--ghost btn--sm"
                data-action="toggle-estado"
                data-id="${escapeHtml(aprendiz.id)}"
                data-estado="${escapeHtml(aprendiz.estado)}"
                title="Cambiar estado mediante PATCH"
              >
                ${toggleLabel}
              </button>
              <button
                type="button"
                class="btn btn--outline-danger btn--sm"
                data-action="delete-aprendiz"
                data-id="${escapeHtml(aprendiz.id)}"
                data-nombre="${escapeHtml(nombreCompleto)}"
                data-documento="${escapeHtml(aprendiz.documento)}"
                title="Eliminar aprendiz mediante DELETE"
              >
                Eliminar
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

/* ============================
 *  Renderizado de Oferta Académica
 * ============================ */

export function renderProgramas(programas) {
  const grid = document.getElementById('grid-programas');

  if (!programas.length) {
    grid.innerHTML = '<p class="table-empty">No hay programas registrados.</p>';
    return;
  }

  grid.innerHTML = programas
    .map((programa) => {
      const activo = Boolean(programa.estado);
      return `
        <article class="program-card">
          <div class="program-card__top">
            <span class="program-card__code">${escapeHtml(programa.codigo)}</span>
            <span class="badge ${activo ? 'badge--active' : 'badge--inactive'}">
              ${activo ? 'Activo' : 'Inactivo'}
            </span>
          </div>
          <h3 class="program-card__name">${escapeHtml(programa.nombre)}</h3>
          <div class="program-card__meta">
            <span><strong>Nivel:</strong> ${escapeHtml(programa.nivel)}</span>
            <span><strong>Duración:</strong> ${escapeHtml(programa.duracion)} meses</span>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderCursosTable(cursos, instructores) {
  const tbody = document.getElementById('tbody-cursos');
  const instructorMap = new Map(instructores.map((i) => [String(i.id), `${i.nombres} ${i.apellidos}`]));

  if (!cursos.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-empty">No hay cursos disponibles.</td></tr>';
    return;
  }

  tbody.innerHTML = cursos
    .map((curso) => {
      const instructorNombre = instructorMap.get(String(curso.instructorId)) || 'Sin asignar';
      const disponible = curso.estado === 'Disponible';
      return `
        <tr>
          <td><strong>${escapeHtml(curso.nombre)}</strong></td>
          <td>${escapeHtml(curso.descripcion)}</td>
          <td><strong>${escapeHtml(curso.horas)} horas</strong></td>
          <td>${escapeHtml(instructorNombre)}</td>
          <td>
            <span class="badge ${disponible ? 'badge--active' : 'badge--inactive'}">
              ${escapeHtml(curso.estado)}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

/* ============================
 *  Renderizado de Matrículas
 * ============================ */

export function renderMatriculaSelects(aprendices, cursos) {
  const selectAprendiz = document.getElementById('mat-aprendiz');
  const selectCurso = document.getElementById('mat-curso');

  const aprendizOptions = aprendices.length
    ? ['<option value="">Selecciona un aprendiz...</option>']
        .concat(
          aprendices.map(
            (a) =>
              `<option value="${escapeHtml(a.id)}">${escapeHtml(a.documento)} — ${escapeHtml(a.nombres)} ${escapeHtml(a.apellidos)} (${escapeHtml(a.estado)})</option>`
          )
        )
        .join('')
    : '<option value="">No hay aprendices disponibles</option>';

  const cursoOptions = cursos.length
    ? ['<option value="">Selecciona un curso...</option>']
        .concat(
          cursos.map(
            (c) =>
              `<option value="${escapeHtml(c.id)}">${escapeHtml(c.nombre)} (${escapeHtml(c.horas)} h)</option>`
          )
        )
        .join('')
    : '<option value="">No hay cursos disponibles</option>';

  selectAprendiz.innerHTML = aprendizOptions;
  selectCurso.innerHTML = cursoOptions;
}

export function renderMatriculasTable(matriculas, aprendices, cursos) {
  const tbody = document.getElementById('tbody-matriculas');
  const aprendizMap = new Map(aprendices.map((a) => [String(a.id), `${a.nombres} ${a.apellidos}`]));
  const cursoMap = new Map(cursos.map((c) => [String(c.id), c.nombre]));

  if (!matriculas.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-empty">No hay matrículas registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = matriculas
    .map((m) => {
      const aprendizNombre = aprendizMap.get(String(m.aprendizId)) || `Aprendiz #${m.aprendizId}`;
      const cursoNombre = cursoMap.get(String(m.cursoId)) || `Curso #${m.cursoId}`;
      const esMatriculado = m.estado === 'Matriculado';

      return `
        <tr>
          <td><code>#${escapeHtml(m.id)}</code></td>
          <td>${escapeHtml(aprendizNombre)}</td>
          <td>${escapeHtml(cursoNombre)}</td>
          <td>${escapeHtml(m.fechaMatricula)}</td>
          <td>
            <span class="badge ${esMatriculado ? 'badge--active' : 'badge--warning'}">
              ${escapeHtml(m.estado)}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

/* ============================
 *  Renderizado de Calificaciones
 * ============================ */

export function renderCalificacionesTable(calificaciones, matriculas, aprendices, cursos) {
  const tbody = document.getElementById('tbody-calificaciones');
  const matriculaMap = new Map(matriculas.map((m) => [String(m.id), m]));
  const aprendizMap = new Map(aprendices.map((a) => [String(a.id), `${a.nombres} ${a.apellidos}`]));
  const cursoMap = new Map(cursos.map((c) => [String(c.id), c.nombre]));

  if (!calificaciones.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="table-empty">No hay calificaciones registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = calificaciones
    .map((cal) => {
      const notaNum = Number(cal.nota);
      const esNotaBaja = notaNum < 3.0;
      const matricula = matriculaMap.get(String(cal.matriculaId));
      const aprendizNombre = matricula
        ? aprendizMap.get(String(matricula.aprendizId)) || `Aprendiz #${matricula.aprendizId}`
        : 'No asociado';
      const cursoNombre = matricula
        ? cursoMap.get(String(matricula.cursoId)) || `Curso #${matricula.cursoId}`
        : 'No asociado';

      return `
        <tr class="${esNotaBaja ? 'grade-row--low' : ''}">
          <td><code>#${escapeHtml(cal.matriculaId)}</code></td>
          <td>${escapeHtml(aprendizNombre)}</td>
          <td>${escapeHtml(cursoNombre)}</td>
          <td>
            <span class="grade-score ${esNotaBaja ? 'grade-score--low' : 'grade-score--ok'}">
              ${notaNum.toFixed(1)}
            </span>
          </td>
          <td>${escapeHtml(cal.observacion)}</td>
          <td>${escapeHtml(cal.fecha)}</td>
          <td>
            <span class="badge ${esNotaBaja ? 'badge--danger' : 'badge--pass'}">
              ${esNotaBaja ? 'Alerta · Nota < 3.0' : 'Aprobado'}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

/* ============================
 *  Retroalimentación HTTP y Toasts (Fase 3)
 * ============================ */

export function renderHttpBanner(entry) {
  const methodEl = document.getElementById('http-banner-method');
  const codeEl = document.getElementById('http-banner-code');
  const messageEl = document.getElementById('http-banner-message');

  const methodLower = entry.method.toLowerCase();
  methodEl.className = `method-badge method-badge--${methodLower}`;
  methodEl.textContent = entry.method;

  const isSuccess = entry.status >= 200 && entry.status < 300;
  codeEl.className = `http-code ${isSuccess ? 'http-code--ok' : 'http-code--error'}`;
  codeEl.textContent = entry.status > 0 ? `${entry.status} ${entry.statusText}` : 'ERROR RED';

  messageEl.textContent = `${entry.endpoint} — ${entry.detail} (${entry.durationMs} ms)`;
}

export function renderHttpLogs(logs) {
  const tbody = document.getElementById('tbody-http-logs');
  document.getElementById('http-log-count').textContent = logs.length;

  if (!logs.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Aún no se registran peticiones.</td></tr>';
    return;
  }

  tbody.innerHTML = logs
    .map((entry) => {
      const methodLower = entry.method.toLowerCase();
      const isSuccess = entry.status >= 200 && entry.status < 300;
      const codeText = entry.status > 0 ? `${entry.status} ${entry.statusText}` : 'RED';
      return `
        <tr>
          <td><code>${escapeHtml(entry.timestamp)}</code></td>
          <td><span class="method-badge method-badge--${escapeHtml(methodLower)}">${escapeHtml(entry.method)}</span></td>
          <td><code>${escapeHtml(entry.endpoint)}</code></td>
          <td><span class="http-code ${isSuccess ? 'http-code--ok' : 'http-code--error'}">${escapeHtml(codeText)}</span></td>
          <td>${escapeHtml(entry.durationMs)} ms</td>
          <td>${escapeHtml(entry.detail)}</td>
        </tr>
      `;
    })
    .join('');
}

export function showToast({ code, message, variant = 'success' }) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast--${variant}`;
  toast.innerHTML = `
    <span class="toast__code">${escapeHtml(code)}</span>
    <span>${escapeHtml(message)}</span>
  `;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 4500);
}

export function showInlineAlert(elementId, message, variant = 'error') {
  const el = document.getElementById(elementId);
  el.hidden = false;
  el.className = `inline-alert inline-alert--${variant}`;
  el.textContent = message;
}

export function hideInlineAlert(elementId) {
  const el = document.getElementById(elementId);
  el.hidden = true;
  el.textContent = '';
}

export function renderTest404Result({ ok, status, statusText, endpoint, message }) {
  const box = document.getElementById('test-404-result');
  box.hidden = false;

  if (!ok) {
    box.className = 'alert-box alert-box--error';
    box.innerHTML = `
      <strong>Error capturado correctamente (HTTP ${escapeHtml(status)} ${escapeHtml(statusText)})</strong><br />
      <span>Endpoint consultado: <code>GET ${escapeHtml(endpoint)}</code></span><br />
      <span>${escapeHtml(message)} La aplicación continúa operando con normalidad sin bloquearse.</span>
    `;
  } else {
    box.className = 'alert-box alert-box--success';
    box.innerHTML = `
      <strong>El recurso existe (HTTP ${escapeHtml(status)} ${escapeHtml(statusText)})</strong><br />
      <span>Endpoint consultado: <code>GET ${escapeHtml(endpoint)}</code>. Prueba con un ID inexistente como <code>99999</code> para provocar 404.</span>
    `;
  }
}
