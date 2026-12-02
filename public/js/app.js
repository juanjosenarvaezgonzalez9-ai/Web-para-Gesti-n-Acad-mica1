/**
 * Capa de Controlador / Orquestación
 * Responsabilidad única: gestionar estado en memoria, eventos del usuario,
 * validaciones de negocio y coordinar api.js (red) con render.js (DOM).
 */

import * as api from './services/api.js';
import * as ui from './ui/render.js';

const state = {
  aprendices: [],
  programas: [],
  cursos: [],
  instructores: [],
  matriculas: [],
  calificaciones: [],
  httpLogs: [],
  filtroAprendices: '',
  pendingDeleteId: null
};

/* ============================
 *  Registro y retroalimentación HTTP (Fase 3)
 * ============================ */

function recordHttpEvent({ method, endpoint, status, statusText, durationMs, timestamp, detail }, showNotification = false) {
  const entry = {
    method,
    endpoint,
    status,
    statusText,
    durationMs,
    timestamp: timestamp || new Date().toLocaleTimeString('es-CO', { hour12: false }),
    detail
  };

  state.httpLogs.unshift(entry);
  if (state.httpLogs.length > 50) {
    state.httpLogs.pop();
  }

  ui.renderHttpBanner(entry);
  ui.renderHttpLogs(state.httpLogs);

  if (showNotification) {
    const isOk = status >= 200 && status < 300;
    ui.showToast({
      code: status > 0 ? `${status} ${statusText}` : 'ERROR',
      message: detail,
      variant: isOk ? 'success' : 'error'
    });
  }
}

function handleApiError(error, contextMessage) {
  const status = error instanceof api.ApiError ? error.status : 0;
  const statusText = error instanceof api.ApiError ? error.statusText : 'Error';
  const method = error instanceof api.ApiError ? error.method : 'HTTP';
  const endpoint = error instanceof api.ApiError ? error.endpoint : '-';
  const durationMs = error instanceof api.ApiError ? error.durationMs : 0;
  const timestamp = error instanceof api.ApiError ? error.timestamp : undefined;

  if (status === 0) {
    ui.setServerStatus(false, 'Servidor desconectado (puerto 3000)');
  }

  recordHttpEvent(
    {
      method,
      endpoint,
      status,
      statusText,
      durationMs,
      timestamp,
      detail: error.message || contextMessage
    },
    true
  );
}

/* ============================
 *  Navegación por pestañas
 * ============================ */

function activateTab(tabName) {
  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.tab-panel');

  tabs.forEach((tab) => {
    const active = tab.dataset.tab === tabName;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  panels.forEach((panel) => {
    const active = panel.id === `panel-${tabName}`;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });
}

/* ============================
 *  Sincronización y render global
 * ============================ */

function renderAllViews() {
  const term = state.filtroAprendices.trim().toLowerCase();
  const aprendicesFiltrados = term
    ? state.aprendices.filter((a) => {
        const texto = `${a.documento} ${a.nombres} ${a.apellidos} ${a.ciudad} ${a.estado}`.toLowerCase();
        return texto.includes(term);
      })
    : state.aprendices;

  ui.renderKpis(state);
  ui.renderAprendicesTable(aprendicesFiltrados);
  ui.renderProgramas(state.programas);
  ui.renderCursosTable(state.cursos, state.instructores);
  ui.renderMatriculaSelects(state.aprendices, state.cursos);
  ui.renderMatriculasTable(state.matriculas, state.aprendices, state.cursos);
  ui.renderCalificacionesTable(state.calificaciones, state.matriculas, state.aprendices, state.cursos);
}

async function cargarAprendices(notify = false) {
  const res = await api.getAprendices();
  state.aprendices = res.data || [];
  recordHttpEvent({ ...res, detail: `Consulta de aprendices (${state.aprendices.length} registros)` }, notify);
  renderAllViews();
}

async function cargarOferta(notify = false) {
  const [resProgramas, resCursos, resInstructores] = await Promise.all([
    api.getProgramas(),
    api.getCursos(),
    api.getInstructores()
  ]);

  state.programas = resProgramas.data || [];
  state.cursos = resCursos.data || [];
  state.instructores = resInstructores.data || [];

  recordHttpEvent({ ...resProgramas, detail: `Programas cargados (${state.programas.length})` }, false);
  recordHttpEvent({ ...resInstructores, detail: `Instructores cargados (${state.instructores.length})` }, false);
  recordHttpEvent({ ...resCursos, detail: `Cursos disponibles cargados (${state.cursos.length})` }, notify);

  renderAllViews();
}

async function cargarMatriculas(notify = false) {
  const res = await api.getMatriculas();
  state.matriculas = res.data || [];
  recordHttpEvent({ ...res, detail: `Matrículas consultadas (${state.matriculas.length} registros)` }, notify);
  renderAllViews();
}

async function cargarCalificaciones(notify = false) {
  const res = await api.getCalificaciones();
  state.calificaciones = res.data || [];
  recordHttpEvent({ ...res, detail: `Calificaciones consultadas (${state.calificaciones.length} registros)` }, notify);
  renderAllViews();
}

async function sincronizarTodo(notify = false) {
  try {
    await Promise.all([
      cargarAprendices(false),
      cargarOferta(false),
      cargarMatriculas(false),
      cargarCalificaciones(false)
    ]);
    ui.setServerStatus(true, 'Conectado a json-server (:3000)');
    if (notify) {
      ui.showToast({
        code: '200 OK',
        message: 'Todas las colecciones fueron sincronizadas desde db.json.',
        variant: 'success'
      });
    }
  } catch (error) {
    handleApiError(error, 'Error al sincronizar colecciones con el servidor.');
  }
}

/* ============================
 *  Módulo 1: Registro (POST), Estado (PATCH), Eliminación (DELETE)
 * ============================ */

async function onSubmitAprendiz(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const errDoc = document.getElementById('err-documento');
  const inputDoc = document.getElementById('apr-documento');
  const submitBtn = document.getElementById('btn-submit-aprendiz');

  ui.hideInlineAlert('form-aprendiz-alert');
  errDoc.textContent = '';
  inputDoc.classList.remove('is-invalid');

  if (!form.checkValidity()) {
    ui.showInlineAlert('form-aprendiz-alert', 'Por favor completa todos los campos obligatorios con un formato válido.');
    form.reportValidity();
    return;
  }

  const formData = new FormData(form);
  const nuevoAprendiz = {
    documento: String(formData.get('documento') || '').trim(),
    nombres: String(formData.get('nombres') || '').trim(),
    apellidos: String(formData.get('apellidos') || '').trim(),
    correo: String(formData.get('correo') || '').trim(),
    telefono: String(formData.get('telefono') || '').trim(),
    fechaNacimiento: String(formData.get('fechaNacimiento') || '').trim(),
    ciudad: String(formData.get('ciudad') || '').trim(),
    estado: String(formData.get('estado') || 'Activo')
  };

  submitBtn.disabled = true;

  try {
    // Validación previa contra el servidor para evitar documentos duplicados antes del POST
    const checkRes = await api.getAprendizByDocumento(nuevoAprendiz.documento);
    recordHttpEvent({
      ...checkRes,
      detail: `Validación de documento único (${nuevoAprendiz.documento})`
    });

    const duplicadoServidor = Array.isArray(checkRes.data) && checkRes.data.some(
      (item) => String(item.documento).trim() === nuevoAprendiz.documento
    );

    if (duplicadoServidor) {
      inputDoc.classList.add('is-invalid');
      errDoc.textContent = `El documento ${nuevoAprendiz.documento} ya se encuentra registrado.`;
      ui.showInlineAlert(
        'form-aprendiz-alert',
        `No se envió la petición POST: el número de documento ${nuevoAprendiz.documento} ya existe en db.json.`
      );
      ui.showToast({
        code: 'VALIDACIÓN',
        message: `Documento duplicado (${nuevoAprendiz.documento}). Registro cancelado.`,
        variant: 'warning'
      });
      return;
    }

    // Enviar POST /aprendices
    const postRes = await api.createAprendiz(nuevoAprendiz);
    recordHttpEvent(
      {
        ...postRes,
        detail: `Aprendiz ${nuevoAprendiz.nombres} ${nuevoAprendiz.apellidos} registrado exitosamente.`
      },
      true
    );

    form.reset();
    document.getElementById('apr-estado').value = 'Activo';
    ui.showInlineAlert(
      'form-aprendiz-alert',
      `Aprendiz registrado correctamente (HTTP ${postRes.status} ${postRes.statusText}).`,
      'success'
    );

    await cargarAprendices(false);
  } catch (error) {
    handleApiError(error, 'Error al registrar el aprendiz.');
    ui.showInlineAlert('form-aprendiz-alert', error.message);
  } finally {
    submitBtn.disabled = false;
  }
}

async function onToggleEstadoAprendiz(id, estadoActual) {
  const nuevoEstado = estadoActual === 'Activo' ? 'Inactivo' : 'Activo';
  try {
    const res = await api.updateAprendizEstado(id, nuevoEstado);
    recordHttpEvent(
      {
        ...res,
        detail: `Estado del aprendiz #${id} actualizado a "${nuevoEstado}".`
      },
      true
    );
    await cargarAprendices(false);
  } catch (error) {
    handleApiError(error, `No se pudo actualizar el estado del aprendiz #${id}.`);
  }
}

function openDeleteConfirmation({ id, nombre, documento }) {
  state.pendingDeleteId = id;
  const dialog = document.getElementById('confirm-dialog');
  const message = document.getElementById('confirm-dialog-message');
  message.innerHTML = `¿Confirmas eliminar al aprendiz <strong>${nombre}</strong> (documento <code>${documento}</code>)? Esta acción ejecutará <code>DELETE /aprendices/${id}</code> en <code>db.json</code>.`;
  dialog.showModal();
}

async function confirmDeleteAprendiz() {
  const dialog = document.getElementById('confirm-dialog');
  const id = state.pendingDeleteId;
  if (!id) return;

  const confirmBtn = document.getElementById('btn-confirm-delete');
  confirmBtn.disabled = true;

  try {
    const res = await api.deleteAprendiz(id);
    recordHttpEvent(
      {
        ...res,
        detail: `Aprendiz #${id} eliminado permanentemente de db.json.`
      },
      true
    );
    dialog.close();
    state.pendingDeleteId = null;
    await cargarAprendices(false);
  } catch (error) {
    handleApiError(error, `No se pudo eliminar el aprendiz #${id}.`);
  } finally {
    confirmBtn.disabled = false;
  }
}

/* ============================
 *  Módulo 3: Proceso de Matrícula (POST)
 * ============================ */

async function onSubmitMatricula(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitBtn = document.getElementById('btn-submit-matricula');
  ui.hideInlineAlert('form-matricula-alert');

  if (!form.checkValidity()) {
    ui.showInlineAlert('form-matricula-alert', 'Selecciona un aprendiz, un curso y una fecha válida.');
    form.reportValidity();
    return;
  }

  const formData = new FormData(form);
  const nuevaMatricula = {
    aprendizId: String(formData.get('aprendizId')),
    cursoId: String(formData.get('cursoId')),
    fechaMatricula: String(formData.get('fechaMatricula')),
    estado: String(formData.get('estado') || 'Matriculado')
  };

  // Prevenir matrícula duplicada del mismo aprendiz en el mismo curso si ya está Matriculado
  const yaMatriculado = state.matriculas.some(
    (m) =>
      String(m.aprendizId) === nuevaMatricula.aprendizId &&
      String(m.cursoId) === nuevaMatricula.cursoId &&
      m.estado === 'Matriculado'
  );

  if (yaMatriculado) {
    ui.showInlineAlert(
      'form-matricula-alert',
      'Este aprendiz ya tiene una matrícula activa en el curso seleccionado.'
    );
    return;
  }

  submitBtn.disabled = true;

  try {
    const res = await api.createMatricula(nuevaMatricula);
    recordHttpEvent(
      {
        ...res,
        detail: `Nueva matrícula #${res.data?.id ?? ''} registrada correctamente.`
      },
      true
    );

    ui.showInlineAlert(
      'form-matricula-alert',
      `Matrícula registrada con éxito (HTTP ${res.status} ${res.statusText}).`,
      'success'
    );

    await cargarMatriculas(false);
  } catch (error) {
    handleApiError(error, 'Error al registrar la matrícula.');
    ui.showInlineAlert('form-matricula-alert', error.message);
  } finally {
    submitBtn.disabled = false;
  }
}

/* ============================
 *  Fase 3: Prueba controlada de error 404
 * ============================ */

async function onSubmitTest404(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const coleccion = String(formData.get('coleccion') || 'aprendices');
  const id = String(formData.get('id') || '99999').trim();
  const btn = document.getElementById('btn-run-404');

  btn.disabled = true;

  try {
    const res = await api.consultarRecursoPorId(coleccion, id);
    recordHttpEvent(
      {
        ...res,
        detail: `Prueba de recurso existente: ${res.endpoint}`
      },
      true
    );
    ui.renderTest404Result({
      ok: true,
      status: res.status,
      statusText: res.statusText,
      endpoint: res.endpoint,
      message: 'El recurso fue encontrado en db.json.'
    });
  } catch (error) {
    handleApiError(error, 'Error capturado durante la prueba controlada 404.');
    ui.renderTest404Result({
      ok: false,
      status: error.status ?? 0,
      statusText: error.statusText ?? 'Error',
      endpoint: error.endpoint ?? `/${coleccion}/${id}`,
      message: error.message
    });
  } finally {
    btn.disabled = false;
  }
}

/* ============================
 *  Inicialización y enlace de eventos
 * ============================ */

function bindEvents() {
  // Pestañas
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
  });

  document.getElementById('btn-open-protocol').addEventListener('click', () => {
    activateTab('protocolo');
  });

  // Botones de recarga
  document.getElementById('btn-sync-all').addEventListener('click', () => sincronizarTodo(true));
  document.getElementById('btn-reload-aprendices').addEventListener('click', async () => {
    try {
      await cargarAprendices(true);
    } catch (error) {
      handleApiError(error, 'Error al recargar aprendices.');
    }
  });
  document.getElementById('btn-reload-oferta').addEventListener('click', async () => {
    try {
      await cargarOferta(true);
    } catch (error) {
      handleApiError(error, 'Error al recargar oferta académica.');
    }
  });
  document.getElementById('btn-reload-matriculas').addEventListener('click', async () => {
    try {
      await cargarMatriculas(true);
    } catch (error) {
      handleApiError(error, 'Error al recargar matrículas.');
    }
  });
  document.getElementById('btn-reload-calificaciones').addEventListener('click', async () => {
    try {
      await cargarCalificaciones(true);
    } catch (error) {
      handleApiError(error, 'Error al recargar calificaciones.');
    }
  });

  // Filtro de aprendices
  document.getElementById('search-aprendices').addEventListener('input', (e) => {
    state.filtroAprendices = e.target.value;
    renderAllViews();
  });

  // Delegación de eventos en tabla de aprendices (PATCH y DELETE)
  document.getElementById('tbody-aprendices').addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;

    const { action, id, estado, nombre, documento } = button.dataset;
    if (action === 'toggle-estado') {
      onToggleEstadoAprendiz(id, estado);
    } else if (action === 'delete-aprendiz') {
      openDeleteConfirmation({ id, nombre, documento });
    }
  });

  // Modal de confirmación DELETE
  const dialog = document.getElementById('confirm-dialog');
  document.getElementById('btn-cancel-delete').addEventListener('click', () => {
    state.pendingDeleteId = null;
    dialog.close();
  });
  document.getElementById('btn-confirm-delete').addEventListener('click', confirmDeleteAprendiz);

  // Formularios
  document.getElementById('form-aprendiz').addEventListener('submit', onSubmitAprendiz);
  document.getElementById('form-matricula').addEventListener('submit', onSubmitMatricula);
  document.getElementById('form-test-404').addEventListener('submit', onSubmitTest404);

  // Limpiar logs HTTP
  document.getElementById('btn-clear-logs').addEventListener('click', () => {
    state.httpLogs = [];
    ui.renderHttpLogs(state.httpLogs);
  });
}

function initDefaults() {
  const today = new Date().toISOString().slice(0, 10);
  const fechaMatricula = document.getElementById('mat-fecha');
  if (fechaMatricula && !fechaMatricula.value) {
    fechaMatricula.value = today;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initDefaults();
  bindEvents();
  sincronizarTodo(false);
});
